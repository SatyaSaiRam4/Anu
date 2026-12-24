"""Ensure required singleton rows and default gallery categories exist."""
from datetime import datetime
from zoneinfo import ZoneInfo

from sqlalchemy.orm import Session

from app.models import CoupleDetails, GalleryCategory, Invitation, WeddingSettings, WeddingVenue
from app.schemas import DEFAULT_SECTIONS

IST = ZoneInfo("Asia/Kolkata")

DEFAULT_CATEGORIES = [
    ("bride", "Bride", "పెళ్లికూతురు"),
    ("groom", "Groom", "పెళ్లికొడుకు"),
    ("couple", "Couple", "జంట"),
    ("engagement", "Engagement", "నిశ్చితార్థం"),
    ("haldi", "Haldi", "పసుపు"),
    ("wedding", "Wedding", "వివాహం"),
    ("reception", "Reception", "రిసెప్షన్"),
    ("family", "Family Memories", "కుటుంబ జ్ఞాపకాలు"),
]


def ensure_defaults(db: Session) -> None:
    if not db.get(WeddingSettings, 1):
        db.add(
            WeddingSettings(
                id=1,
                wedding_date=datetime(2026, 12, 29, 0, 0, tzinfo=IST),
                sections=dict(DEFAULT_SECTIONS),
                share_title="PelliVerse – A Celebration of Togetherness",
                share_description="You are warmly invited to celebrate our wedding on 29 December 2026.",
            )
        )
    if not db.get(CoupleDetails, 1):
        db.add(CoupleDetails(id=1, engagement_photos=[]))
    if not db.get(Invitation, 1):
        db.add(
            Invitation(
                id=1,
                message=(
                    "With the blessings of the Almighty and our elders, we joyfully invite you "
                    "and your family to grace the wedding ceremony and bless the couple."
                ),
                message_te=(
                    "భగవంతుని కృపతో, పెద్దల ఆశీస్సులతో జరుగు మా వివాహ మహోత్సవానికి "
                    "మీరు సకుటుంబ సపరివార సమేతంగా విచ్చేసి, వధూవరులను ఆశీర్వదించవలసిందిగా ప్రార్థన."
                ),
            )
        )
    if not db.query(WeddingVenue).filter(WeddingVenue.is_primary.is_(True)).first():
        db.add(WeddingVenue(is_primary=True, contacts=[]))
    existing = {c.slug for c in db.query(GalleryCategory.slug)}
    for i, (slug, name, name_te) in enumerate(DEFAULT_CATEGORIES):
        if slug not in existing:
            db.add(GalleryCategory(slug=slug, name=name, name_te=name_te, sort_order=i))
    db.commit()
