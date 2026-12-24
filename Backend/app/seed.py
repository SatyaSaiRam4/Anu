"""Seed the database.

    python -m app.seed            # defaults only (categories, singleton rows) – safe for production
    python -m app.seed --sample   # + clearly-marked SAMPLE couple/venue/events/wishes, for local development

Sample data uses placeholder names and a placeholder venue. Never run --sample against production.
"""
import sys
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from app.bootstrap import ensure_defaults
from app.database import SessionLocal
from app.models import CoupleDetails, GuestWish, WeddingEvent, WeddingSettings, WeddingVenue

IST = ZoneInfo("Asia/Kolkata")


def sample(db) -> None:
    s = db.get(WeddingSettings, 1)
    s.muhurtham_at = datetime(2026, 12, 29, 10, 30, tzinfo=IST)
    s.developer_name = "Sample Developer"

    c = db.get(CoupleDetails, 1)
    c.groom_name, c.groom_name_te = "Arjun (Sample)", "అర్జున్"
    c.bride_name, c.bride_name_te = "Meera (Sample)", "మీరా"
    c.groom_parents = "Sri Sample Rao & Smt. Sample Lakshmi"
    c.bride_parents = "Sri Sample Murthy & Smt. Sample Padma"
    c.groom_intro = "Sample introduction for the groom. Replace from the admin dashboard."
    c.bride_intro = "Sample introduction for the bride. Replace from the admin dashboard."
    c.couple_story = "Sample couple story. Replace from the admin dashboard."

    v = db.query(WeddingVenue).filter(WeddingVenue.is_primary.is_(True)).first()
    v.name = "Sample Function Hall"
    v.address = "1-2-3, Sample Road"
    v.city = "Sample City"
    v.district = "Sample District"
    v.state = "Andhra Pradesh"
    v.contacts = [{"name": "Sample Contact", "phone": "+91 90000 00000"}]
    v.parking_info = "Sample parking note."

    if not db.query(WeddingEvent).count():
        db.add_all([
            WeddingEvent(kind="muhurtham", name="Sumuhurtham", name_te="సుముహూర్తం",
                         starts_at=datetime(2026, 12, 29, 10, 30, tzinfo=IST), sort_order=0),
            WeddingEvent(kind="lunch", name="Wedding Lunch", name_te="విందు భోజనం",
                         time_label="After the Muhurtham", sort_order=1),
            WeddingEvent(kind="reception", name="Reception", name_te="రిసెప్షన్",
                         starts_at=datetime(2026, 12, 29, 19, 0, tzinfo=IST), sort_order=2),
        ])

    if not db.query(GuestWish).count():
        now = datetime.now(timezone.utc)
        db.add_all([
            GuestWish(guest_name="Sample Guest", relationship_label="Family friend",
                      message="Wishing you both a lifetime of love and happiness!", status="approved", approved_at=now),
            GuestWish(guest_name="నమూనా అతిథి", relationship_label="బంధువు",
                      message="నూరేళ్లు చల్లగా వర్ధిల్లండి! మీ దాంపత్యం ఆనందమయం కావాలి.", language="te",
                      status="approved", is_featured=True, approved_at=now),
            GuestWish(guest_name="Pending Guest", message="This one waits for approval.", status="pending"),
        ])
    db.commit()


if __name__ == "__main__":
    with SessionLocal() as db:
        ensure_defaults(db)
        if "--sample" in sys.argv:
            sample(db)
            print("Seeded defaults + SAMPLE data.")
        else:
            print("Seeded defaults.")
