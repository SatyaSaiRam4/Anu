"""Admin API. Every route except /session requires a valid admin session cookie."""
from __future__ import annotations

import csv
import io
import re
from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, Response, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy import func, or_, select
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
)
from app.realtime import hub
from app.maplinks import coords_from_link
from app.routers.public import all_venues, approved_count, primary_venue, wish_payload
from app.schemas import (
    DEFAULT_SECTIONS,
    CategoryIn,
    CategoryOut,
    CoupleIn,
    CoupleOut,
    EventIn,
    EventOut,
    ImageOut,
    ImagePatch,
    InvitationIn,
    InvitationOut,
    MapLinkIn,
    ReorderIn,
    SettingsIn,
    SettingsOut,
    TokenIn,
    UploadAdminOut,
    VenueIn,
    VenueOut,
    WeddingIn,
    WishAdminOut,
)
from app.security import create_session, end_session, rate_limit, require_admin, verify_access_token
from app.storage import delete_media, read_limited, store_av, store_image

router = APIRouter(prefix="/api/admin", tags=["admin"])
Admin = Depends(require_admin)


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _apply(obj, data: dict) -> None:
    for k, v in data.items():
        setattr(obj, k, v)


# ---------- session ----------

@router.post("/session", dependencies=[Depends(rate_limit("admin-session", 10, 900))])
def open_session(body: TokenIn, request: Request, response: Response, db: Session = Depends(get_db)):
    if not verify_access_token(body.token):
        raise HTTPException(401, "This admin link is not valid.")
    create_session(db, response, request.headers.get("user-agent", ""))
    return {"ok": True}


@router.get("/me", dependencies=[Admin])
def me():
    return {"ok": True}


@router.post("/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    end_session(db, request, response)
    return {"ok": True}


# ---------- dashboard ----------

@router.get("/dashboard", dependencies=[Admin])
def dashboard(db: Session = Depends(get_db)):
    def count(model, *where):
        return db.scalar(select(func.count()).select_from(model).where(*where)) or 0

    visits = count(WebsiteAnalytics, WebsiteAnalytics.event_type == "visit")
    unique = db.scalar(
        select(func.count(func.distinct(WebsiteAnalytics.visitor_id))).where(
            WebsiteAnalytics.event_type == "visit", WebsiteAnalytics.visitor_id != ""
        )
    ) or 0
    recent = (
        db.query(WebsiteAnalytics)
        .filter(WebsiteAnalytics.event_type.in_(["wish", "upload"]))
        .order_by(WebsiteAnalytics.id.desc())
        .limit(12)
        .all()
    )
    s = db.get(WeddingSettings, 1)
    return {
        "visits": visits,
        "unique_visitors": unique,
        "wishes_total": count(GuestWish),
        "wishes_approved": count(GuestWish, GuestWish.status == "approved"),
        "wishes_pending": count(GuestWish, GuestWish.status == "pending"),
        "photos_total": count(GalleryImage),
        "guest_uploads_pending": count(GuestUpload, GuestUpload.status == "pending"),
        "muhurtham_at": s.muhurtham_at if s else None,
        "wedding_date": s.wedding_date if s else None,
        "published": s.published if s else False,
        "recent": [
            {"type": r.event_type, "detail": r.detail, "at": r.created_at} for r in recent
        ],
    }


# ---------- media (generic upload for photo/video/music fields) ----------

@router.post("/media", dependencies=[Admin])
async def upload_media(
    file: UploadFile = File(...),
    kind: Annotated[str, Form(pattern="^(image|video|audio)$")] = "image",
    db: Session = Depends(get_db),
):
    max_mb = {"image": config.MAX_IMAGE_MB, "video": config.MAX_VIDEO_MB, "audio": config.MAX_AUDIO_MB}[kind]
    data = await read_limited(file, max_mb)

    def work():
        if kind == "image":
            st = store_image(db, data)
            out = {"url": st.url, "thumb_url": st.thumb_url, "width": st.width, "height": st.height}
        else:
            sf = store_av(db, data, file.content_type or "", kind)
            out = {"url": sf.url, "content_type": sf.content_type}
        db.commit()
        return out

    return await run_in_threadpool(work)


# ---------- wedding / settings / invitation / couple ----------

@router.get("/settings", response_model=SettingsOut, dependencies=[Admin])
def get_settings(db: Session = Depends(get_db)):
    return db.get(WeddingSettings, 1)


@router.put("/wedding", response_model=SettingsOut, dependencies=[Admin])
def put_wedding(body: WeddingIn, db: Session = Depends(get_db)):
    s = db.get(WeddingSettings, 1)
    _apply(s, body.model_dump(exclude_unset=True))
    db.commit()
    return s


@router.put("/settings", response_model=SettingsOut, dependencies=[Admin])
def put_settings(body: SettingsIn, db: Session = Depends(get_db)):
    s = db.get(WeddingSettings, 1)
    data = body.model_dump(exclude_unset=True)
    if "sections" in data:
        data["sections"] = {**DEFAULT_SECTIONS, **(s.sections or {}), **data["sections"]}
    _apply(s, data)
    db.commit()
    return s


@router.get("/invitation", response_model=InvitationOut, dependencies=[Admin])
def get_invitation(db: Session = Depends(get_db)):
    return db.get(Invitation, 1)


@router.put("/invitation", response_model=InvitationOut, dependencies=[Admin])
def put_invitation(body: InvitationIn, db: Session = Depends(get_db)):
    inv = db.get(Invitation, 1)
    _apply(inv, body.model_dump(exclude_unset=True))
    db.commit()
    return inv


@router.get("/couple", response_model=CoupleOut, dependencies=[Admin])
def get_couple(db: Session = Depends(get_db)):
    return db.get(CoupleDetails, 1)


@router.put("/couple", response_model=CoupleOut, dependencies=[Admin])
def put_couple(body: CoupleIn, db: Session = Depends(get_db)):
    c = db.get(CoupleDetails, 1)
    _apply(c, body.model_dump(exclude_unset=True))
    db.commit()
    return c


# ---------- venue ----------

@router.get("/venue", response_model=VenueOut | None, dependencies=[Admin])
def get_venue(db: Session = Depends(get_db)):
    return primary_venue(db)


def _clean_venue_data(db: Session, v: WeddingVenue | None, data: dict) -> dict:
    if "contacts" in data:
        data["contacts"] = [c for c in data["contacts"] if c.get("name") or c.get("phone")]
    if data.get("is_primary"):
        q = db.query(WeddingVenue).filter(WeddingVenue.is_primary.is_(True))
        if v is not None and v.id:
            q = q.filter(WeddingVenue.id != v.id)
        q.update({"is_primary": False})
    return data


@router.put("/venue", response_model=VenueOut, dependencies=[Admin])
def put_venue(body: VenueIn, db: Session = Depends(get_db)):
    v = primary_venue(db)
    if not v:
        v = WeddingVenue(is_primary=True, contacts=[])
        db.add(v)
    _apply(v, _clean_venue_data(db, v, body.model_dump(exclude_unset=True)))
    db.commit()
    return v


@router.get("/venues", response_model=list[VenueOut], dependencies=[Admin])
def list_venues(db: Session = Depends(get_db)):
    return all_venues(db)


@router.post("/venues", response_model=VenueOut, status_code=201, dependencies=[Admin])
def create_venue(body: VenueIn, db: Session = Depends(get_db)):
    has_primary = db.query(WeddingVenue).filter(WeddingVenue.is_primary.is_(True)).first()
    v = WeddingVenue(contacts=[], is_primary=not has_primary)
    data = _clean_venue_data(db, None, body.model_dump(exclude_unset=True))
    db.add(v)
    _apply(v, data)
    db.commit()
    return v


@router.put("/venues/{venue_id}", response_model=VenueOut, dependencies=[Admin])
def update_venue(venue_id: int, body: VenueIn, db: Session = Depends(get_db)):
    v = db.get(WeddingVenue, venue_id) or _404("Venue")
    _apply(v, _clean_venue_data(db, v, body.model_dump(exclude_unset=True)))
    db.commit()
    return v


@router.delete("/venues/{venue_id}", status_code=204, dependencies=[Admin])
def delete_venue(venue_id: int, db: Session = Depends(get_db)):
    v = db.get(WeddingVenue, venue_id) or _404("Venue")
    was_primary = v.is_primary
    db.delete(v)
    db.flush()
    if was_primary:
        nxt = db.query(WeddingVenue).order_by(WeddingVenue.id).first()
        if nxt:
            nxt.is_primary = True
    db.commit()


@router.post("/resolve-map", dependencies=[Admin, Depends(rate_limit("resolve-map", 30, 600))])
async def resolve_map(body: MapLinkIn):
    coords = await run_in_threadpool(coords_from_link, body.url)
    if not coords:
        raise HTTPException(422, "Could not find a location in that link. Open the place in Google Maps, tap Share, and copy the link.")
    return {"latitude": round(coords[0], 7), "longitude": round(coords[1], 7)}


# ---------- events ----------

@router.get("/events", response_model=list[EventOut], dependencies=[Admin])
def list_events(db: Session = Depends(get_db)):
    return db.query(WeddingEvent).order_by(WeddingEvent.sort_order, WeddingEvent.id).all()


@router.post("/events", response_model=EventOut, status_code=201, dependencies=[Admin])
def create_event(body: EventIn, db: Session = Depends(get_db)):
    e = WeddingEvent(**body.model_dump())
    db.add(e)
    db.commit()
    return e


@router.put("/events/{event_id}", response_model=EventOut, dependencies=[Admin])
def update_event(event_id: int, body: EventIn, db: Session = Depends(get_db)):
    e = db.get(WeddingEvent, event_id) or _404("Event")
    _apply(e, body.model_dump())
    db.commit()
    return e


@router.delete("/events/{event_id}", status_code=204, dependencies=[Admin])
def delete_event(event_id: int, db: Session = Depends(get_db)):
    e = db.get(WeddingEvent, event_id) or _404("Event")
    db.delete(e)
    db.commit()


def _404(what: str):
    raise HTTPException(404, f"{what} not found.")


# ---------- gallery categories ----------

def _slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:70] or "category"


@router.get("/categories", response_model=list[CategoryOut], dependencies=[Admin])
def list_categories(db: Session = Depends(get_db)):
    return db.query(GalleryCategory).order_by(GalleryCategory.sort_order, GalleryCategory.id).all()


@router.post("/categories", response_model=CategoryOut, status_code=201, dependencies=[Admin])
def create_category(body: CategoryIn, db: Session = Depends(get_db)):
    base = slug = _slugify(body.name)
    n = 2
    while db.query(GalleryCategory).filter(GalleryCategory.slug == slug).first():
        slug = f"{base}-{n}"
        n += 1
    c = GalleryCategory(slug=slug, **body.model_dump())
    db.add(c)
    db.commit()
    return c


@router.put("/categories/{cat_id}", response_model=CategoryOut, dependencies=[Admin])
def update_category(cat_id: int, body: CategoryIn, db: Session = Depends(get_db)):
    c = db.get(GalleryCategory, cat_id) or _404("Category")
    _apply(c, body.model_dump())
    db.commit()
    return c


@router.delete("/categories/{cat_id}", status_code=204, dependencies=[Admin])
def delete_category(cat_id: int, db: Session = Depends(get_db)):
    c = db.get(GalleryCategory, cat_id) or _404("Category")
    db.delete(c)  # images keep existing with category_id = NULL
    db.commit()


# ---------- gallery images ----------

@router.get("/gallery", response_model=list[ImageOut], dependencies=[Admin])
def admin_gallery(db: Session = Depends(get_db)):
    return db.query(GalleryImage).order_by(GalleryImage.sort_order, GalleryImage.id.desc()).all()


@router.post("/gallery", response_model=list[ImageOut], status_code=201, dependencies=[Admin])
async def add_gallery(
    files: list[UploadFile] = File(...),
    category_id: Annotated[int | None, Form()] = None,
    caption: Annotated[str, Form(max_length=500)] = "",
    db: Session = Depends(get_db),
):
    if len(files) > 30:
        raise HTTPException(400, "Upload at most 30 photos at a time.")
    blobs = [await read_limited(f, config.MAX_IMAGE_MB) for f in files]

    def work():
        if category_id is not None and not db.get(GalleryCategory, category_id):
            raise HTTPException(400, "Unknown category.")
        top = db.scalar(select(func.coalesce(func.min(GalleryImage.sort_order), 0))) or 0
        created = []
        for i, data in enumerate(blobs):
            st = store_image(db, data)
            img = GalleryImage(
                category_id=category_id, url=st.url, thumb_url=st.thumb_url,
                width=st.width, height=st.height, caption=caption.strip(),
                sort_order=top - len(blobs) + i, source="admin",
            )
            db.add(img)
            created.append(img)
        db.commit()
        return created

    return await run_in_threadpool(work)


@router.patch("/gallery/{image_id}", response_model=ImageOut, dependencies=[Admin])
def patch_image(image_id: int, body: ImagePatch, db: Session = Depends(get_db)):
    img = db.get(GalleryImage, image_id) or _404("Photo")
    _apply(img, body.model_dump(exclude_unset=True))
    db.commit()
    return img


@router.post("/gallery/reorder", status_code=204, dependencies=[Admin])
def reorder_gallery(body: ReorderIn, db: Session = Depends(get_db)):
    imgs = {i.id: i for i in db.query(GalleryImage).filter(GalleryImage.id.in_(body.ids))}
    for pos, iid in enumerate(body.ids):
        if iid in imgs:
            imgs[iid].sort_order = pos
    db.commit()


@router.post("/gallery/{image_id}/hero", response_model=SettingsOut, dependencies=[Admin])
def set_hero(image_id: int, db: Session = Depends(get_db)):
    img = db.get(GalleryImage, image_id) or _404("Photo")
    s = db.get(WeddingSettings, 1)
    s.hero_image_url = img.url
    db.commit()
    return s


@router.delete("/gallery/{image_id}", status_code=204, dependencies=[Admin])
def delete_image(image_id: int, db: Session = Depends(get_db)):
    img = db.get(GalleryImage, image_id) or _404("Photo")
    in_use = db.query(GuestUpload).filter(GuestUpload.gallery_image_id == image_id).first()
    if not in_use:
        delete_media(db, img.url, img.thumb_url)
    db.delete(img)
    db.commit()


# ---------- guest uploads ----------

@router.get("/guest-uploads", response_model=list[UploadAdminOut], dependencies=[Admin])
def list_uploads(status: str | None = Query(None), db: Session = Depends(get_db)):
    q = db.query(GuestUpload)
    if status:
        q = q.filter(GuestUpload.status == status)
    return q.order_by(GuestUpload.id.desc()).limit(500).all()


@router.patch("/guest-uploads/{upload_id}/approve", response_model=UploadAdminOut, dependencies=[Admin])
def approve_upload(upload_id: int, db: Session = Depends(get_db)):
    u = db.get(GuestUpload, upload_id) or _404("Upload")
    if not u.gallery_image_id:
        fam = db.query(GalleryCategory).filter(GalleryCategory.slug == "family").first()
        img = GalleryImage(
            category_id=u.category_id or (fam.id if fam else None),
            url=u.url, thumb_url=u.thumb_url, width=u.width, height=u.height,
            caption=u.caption, source="guest", contributor=u.guest_name,
        )
        db.add(img)
        db.flush()
        u.gallery_image_id = img.id
    u.status = "approved"
    db.commit()
    return u


@router.patch("/guest-uploads/{upload_id}/reject", response_model=UploadAdminOut, dependencies=[Admin])
def reject_upload(upload_id: int, db: Session = Depends(get_db)):
    u = db.get(GuestUpload, upload_id) or _404("Upload")
    if u.gallery_image_id:
        img = db.get(GalleryImage, u.gallery_image_id)
        if img:
            db.delete(img)
        u.gallery_image_id = None
    u.status = "rejected"
    db.commit()
    return u


@router.delete("/guest-uploads/{upload_id}", status_code=204, dependencies=[Admin])
def delete_upload(upload_id: int, db: Session = Depends(get_db)):
    u = db.get(GuestUpload, upload_id) or _404("Upload")
    if u.gallery_image_id:
        img = db.get(GalleryImage, u.gallery_image_id)
        if img:
            db.delete(img)
    delete_media(db, u.url, u.thumb_url)
    db.delete(u)
    db.commit()


# ---------- wishes ----------

@router.get("/wishes", response_model=list[WishAdminOut], dependencies=[Admin])
def list_wishes(
    status: str | None = Query(None, pattern="^(pending|approved|rejected)$"),
    q: str = Query("", max_length=120),
    db: Session = Depends(get_db),
):
    query = db.query(GuestWish)
    if status:
        query = query.filter(GuestWish.status == status)
    if q.strip():
        like = f"%{q.strip()}%"
        query = query.filter(or_(GuestWish.guest_name.ilike(like), GuestWish.relationship_label.ilike(like)))
    return query.order_by(GuestWish.id.desc()).limit(1000).all()


def _set_wish_status(db: Session, wish_id: int, status: str) -> GuestWish:
    w = db.get(GuestWish, wish_id) or _404("Wish")
    was_approved = w.status == "approved"
    w.status = status
    w.approved_at = _now() if status == "approved" else None
    db.commit()
    count = approved_count(db)
    if status == "approved" and not was_approved:
        hub.broadcast_from_thread({"type": "wish_approved", "wish": wish_payload(w), "count": count})
    elif status != "approved" and was_approved:
        hub.broadcast_from_thread({"type": "wish_removed", "id": w.id, "count": count})
    return w


@router.patch("/wishes/{wish_id}/approve", response_model=WishAdminOut, dependencies=[Admin])
def approve_wish(wish_id: int, db: Session = Depends(get_db)):
    return _set_wish_status(db, wish_id, "approved")


@router.patch("/wishes/{wish_id}/reject", response_model=WishAdminOut, dependencies=[Admin])
def reject_wish(wish_id: int, db: Session = Depends(get_db)):
    return _set_wish_status(db, wish_id, "rejected")


@router.patch("/wishes/{wish_id}/feature", response_model=WishAdminOut, dependencies=[Admin])
def feature_wish(wish_id: int, featured: bool = Query(True), db: Session = Depends(get_db)):
    w = db.get(GuestWish, wish_id) or _404("Wish")
    w.is_featured = featured
    db.commit()
    if w.status == "approved":
        hub.broadcast_from_thread({"type": "wish_updated", "wish": wish_payload(w), "count": approved_count(db)})
    return w


@router.delete("/wishes/{wish_id}", status_code=204, dependencies=[Admin])
def delete_wish(wish_id: int, db: Session = Depends(get_db)):
    w = db.get(GuestWish, wish_id) or _404("Wish")
    was_approved = w.status == "approved"
    delete_media(db, w.photo_url, w.photo_thumb_url)
    db.delete(w)
    db.commit()
    if was_approved:
        hub.broadcast_from_thread({"type": "wish_removed", "id": wish_id, "count": approved_count(db)})


@router.get("/wishes/export.csv", dependencies=[Admin])
def export_wishes(db: Session = Depends(get_db)):
    buf = io.StringIO()
    buf.write("\ufeff")  # BOM so Excel shows Telugu correctly
    wr = csv.writer(buf)
    wr.writerow(["id", "guest_name", "relationship", "message", "language", "status", "featured", "photo_url", "submitted_at"])
    for w in db.query(GuestWish).order_by(GuestWish.id):
        wr.writerow([
            w.id, w.guest_name, w.relationship_label, w.message, w.language,
            w.status, w.is_featured, w.photo_url, w.created_at.isoformat(),
        ])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="pelliverse-wishes.csv"'},
    )
