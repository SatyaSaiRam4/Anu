"""Public (guest-facing) API."""
from __future__ import annotations

import hashlib
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, UploadFile
from sqlalchemy import func, select, update
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool

from app import config
from app.database import get_db
from app.models import (
    CoupleDetails,
    GalleryCategory,
    GalleryImage,
    GuestUpload,
    GuestWish,
    Invitation,
    WebsiteAnalytics,
    WeddingEvent,
    WeddingSettings,
    WeddingVenue,
    WishLike,
)
from app.realtime import hub
from app.schemas import (
    CategoryOut,
    CoupleOut,
    DeviceIn,
    EventOut,
    ImageOut,
    InvitationOut,
    SettingsOut,
    SiteOut,
    VenueOut,
    VisitIn,
    WishOut,
)
from app.security import ip_hash, rate_limit
from app.storage import read_limited, store_image

router = APIRouter(prefix="/api", tags=["public"])


def _settings(db: Session) -> WeddingSettings:
    s = db.get(WeddingSettings, 1)
    if not s:
        raise HTTPException(503, "Site is not initialised yet.")
    return s


def primary_venue(db: Session) -> WeddingVenue | None:
    return (
        db.query(WeddingVenue)
        .order_by(WeddingVenue.is_primary.desc(), WeddingVenue.id)
        .first()
    )


def all_venues(db: Session) -> list[WeddingVenue]:
    return db.query(WeddingVenue).order_by(WeddingVenue.is_primary.desc(), WeddingVenue.id).all()


def approved_count(db: Session) -> int:
    return db.scalar(select(func.count()).select_from(GuestWish).where(GuestWish.status == "approved")) or 0


def wish_payload(w: GuestWish) -> dict:
    return WishOut.model_validate(w).model_dump(mode="json")


@router.get("/site", response_model=SiteOut)
def site(db: Session = Depends(get_db)):
    """Everything the public site needs in one round-trip."""
    return SiteOut(
        settings=SettingsOut.model_validate(_settings(db)),
        invitation=InvitationOut.model_validate(db.get(Invitation, 1)),
        couple=CoupleOut.model_validate(db.get(CoupleDetails, 1)),
        venue=VenueOut.model_validate(v) if (v := primary_venue(db)) else None,
        venues=[VenueOut.model_validate(x) for x in all_venues(db)],
        events=[EventOut.model_validate(e) for e in _events(db)],
    )


@router.get("/wedding")
def wedding(db: Session = Depends(get_db)):
    return {
        "settings": SettingsOut.model_validate(_settings(db)),
        "invitation": InvitationOut.model_validate(db.get(Invitation, 1)),
    }


@router.get("/couple", response_model=CoupleOut)
def couple(db: Session = Depends(get_db)):
    return db.get(CoupleDetails, 1)


def _events(db: Session) -> list[WeddingEvent]:
    return (
        db.query(WeddingEvent)
        .order_by(WeddingEvent.sort_order, WeddingEvent.starts_at.asc().nulls_last(), WeddingEvent.id)
        .all()
    )


@router.get("/events", response_model=list[EventOut])
def events(db: Session = Depends(get_db)):
    return _events(db)


@router.get("/venue", response_model=VenueOut | None)
def venue(db: Session = Depends(get_db)):
    return primary_venue(db)


@router.get("/venues", response_model=list[VenueOut])
def venues(db: Session = Depends(get_db)):
    return all_venues(db)


@router.get("/gallery")
def gallery(db: Session = Depends(get_db)):
    cats = db.query(GalleryCategory).order_by(GalleryCategory.sort_order, GalleryCategory.id).all()
    imgs = db.query(GalleryImage).order_by(GalleryImage.sort_order, GalleryImage.id.desc()).all()
    return {
        "categories": [CategoryOut.model_validate(c) for c in cats],
        "images": [ImageOut.model_validate(i) for i in imgs],
        "allow_downloads": _settings(db).allow_downloads,
    }


@router.get("/wishes")
def wishes(
    db: Session = Depends(get_db),
    limit: int = Query(60, ge=1, le=200),
    before_id: int | None = Query(None),
    featured: bool = False,
):
    q = db.query(GuestWish).filter(GuestWish.status == "approved")
    if featured:
        q = q.filter(GuestWish.is_featured.is_(True))
    if before_id:
        q = q.filter(GuestWish.id < before_id)
    items = q.order_by(GuestWish.id.desc()).limit(limit).all()
    return {"items": [WishOut.model_validate(w) for w in items], "total": approved_count(db)}


def _device_hash(device: str) -> str:
    """The browser's random id, hashed: enough to tell devices apart, nothing about the person."""
    return hashlib.sha256(("pv-device:" + device.strip()).encode()).hexdigest()


@router.get("/wishes/liked")
def liked_wishes(device: str = Query(..., min_length=8, max_length=100), db: Session = Depends(get_db)):
    """Which wishes this device has already given a heart to."""
    ids = db.scalars(select(WishLike.wish_id).where(WishLike.device_hash == _device_hash(device))).all()
    return {"ids": list(ids)}


@router.post("/wishes/{wish_id}/like", dependencies=[Depends(rate_limit("like", 120, 600))])
def like_wish(wish_id: int, body: DeviceIn, db: Session = Depends(get_db)):
    """One heart per device: a second like from the same device changes nothing."""
    w = db.get(GuestWish, wish_id)
    if not w or w.status != "approved":
        raise HTTPException(404, "This wish is no longer here.")
    added = db.execute(
        pg_insert(WishLike)
        .values(wish_id=wish_id, device_hash=_device_hash(body.device))
        .on_conflict_do_nothing(constraint="uq_wish_like_device")
        .returning(WishLike.id)
    ).scalar_one_or_none()
    if added:
        # the count is always the number of devices that liked it, so it can never drift
        total = select(func.count()).select_from(WishLike).where(WishLike.wish_id == wish_id).scalar_subquery()
        db.execute(update(GuestWish).where(GuestWish.id == wish_id).values(likes=total))
    db.commit()
    db.refresh(w)
    if added:
        hub.broadcast_from_thread({"type": "wish_updated", "wish": wish_payload(w), "count": approved_count(db)})
    return {"likes": w.likes, "liked": True}


@router.post(
    "/wishes",
    status_code=201,
    dependencies=[Depends(rate_limit("wish", 6, 600))],
)
async def create_wish(
    request: Request,
    guest_name: Annotated[str, Form(min_length=1, max_length=120)],
    message: Annotated[str, Form(min_length=1, max_length=2000)],
    relationship: Annotated[str, Form(max_length=120)] = "",
    language: Annotated[str, Form(max_length=10)] = "en",
    website: Annotated[str, Form()] = "",  # honeypot: humans leave it empty
    photo: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    if website:
        raise HTTPException(400, "Invalid submission.")
    guest_name, message, relationship = guest_name.strip(), message.strip(), relationship.strip()
    if not guest_name or not message:
        raise HTTPException(422, "Name and blessing are required.")
    photo_bytes = await read_limited(photo, config.MAX_IMAGE_MB) if photo and photo.filename else None

    result = await run_in_threadpool(
        _save_wish, db, request, guest_name, message, relationship, language, photo_bytes
    )
    w, status, count = result
    if status == "approved":
        await hub.broadcast({"type": "wish_approved", "wish": wish_payload(w), "count": count})
    return {"wish": WishOut.model_validate(w), "status": status}


def _save_wish(db, request, guest_name, message, relationship, language, photo_bytes):
    from datetime import datetime, timezone

    s = _settings(db)
    if not s.sections.get("wishes", True):
        raise HTTPException(403, "Wishes are currently closed.")
    stored = store_image(db, photo_bytes) if photo_bytes else None
    # there is no moderation screen: every wish is published straight away
    status = "approved"
    w = GuestWish(
        guest_name=guest_name,
        relationship_label=relationship,
        message=message,
        language="te" if language == "te" else "en",
        photo_url=stored.url if stored else "",
        photo_thumb_url=stored.thumb_url if stored else "",
        status=status,
        approved_at=datetime.now(timezone.utc) if status == "approved" else None,
        ip_hash=ip_hash(request),
    )
    db.add(w)
    db.add(WebsiteAnalytics(event_type="wish", path="/wishes", detail=guest_name[:300]))
    db.commit()
    return w, status, approved_count(db)


@router.post(
    "/guest-uploads",
    status_code=201,
    dependencies=[Depends(rate_limit("upload", 30, 3600))],
)
async def guest_upload(
    request: Request,
    files: list[UploadFile] = File(...),
    guest_name: Annotated[str, Form(max_length=120)] = "",
    caption: Annotated[str, Form(max_length=500)] = "",
    category: Annotated[str, Form(max_length=80)] = "",
    website: Annotated[str, Form()] = "",
    db: Session = Depends(get_db),
):
    if website:
        raise HTTPException(400, "Invalid submission.")
    if not files or len(files) > 10:
        raise HTTPException(400, "Upload between 1 and 10 photos at a time.")
    blobs = [await read_limited(f, config.MAX_IMAGE_MB) for f in files]
    created = await run_in_threadpool(
        _save_uploads, db, request, blobs, guest_name.strip(), caption.strip(), category
    )
    return {"received": created, "status": "pending"}


def _save_uploads(db, request, blobs, guest_name, caption, category) -> int:
    s = _settings(db)
    if not s.guest_uploads_enabled or not s.sections.get("guest_uploads", True):
        raise HTTPException(403, "Photo uploads are currently closed.")
    cat = db.query(GalleryCategory).filter(GalleryCategory.slug == category).first() if category else None
    for data in blobs:
        stored = store_image(db, data)
        db.add(
            GuestUpload(
                guest_name=guest_name,
                caption=caption,
                category_id=cat.id if cat else None,
                url=stored.url,
                thumb_url=stored.thumb_url,
                width=stored.width,
                height=stored.height,
                status="pending",
                ip_hash=ip_hash(request),
            )
        )
    db.add(WebsiteAnalytics(event_type="upload", path="/gallery", detail=f"{guest_name[:200]} ({len(blobs)})"))
    db.commit()
    return len(blobs)


@router.get("/share-image", include_in_schema=False)
def share_image(db: Session = Depends(get_db)):
    """Link-preview image: admin's share image, else hero/couple photo, else the default card."""
    from fastapi.responses import RedirectResponse

    s = _settings(db)
    c = db.get(CoupleDetails, 1)
    url = s.share_image_url or s.hero_image_url or (c.couple_photo_url if c else "") or "/og-image.jpg"
    return RedirectResponse(url, status_code=302, headers={"Cache-Control": "public, max-age=600"})


@router.post("/analytics/visit", status_code=204, dependencies=[Depends(rate_limit("visit", 60, 600))])
def visit(body: VisitIn, db: Session = Depends(get_db)):
    db.add(WebsiteAnalytics(event_type="visit", path=body.path, visitor_id=body.visitor_id))
    db.commit()
