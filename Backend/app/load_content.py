"""Load wedding details from a JSON file into the database.

    python -m app.load_content                 # uses content/wedding.json
    python -m app.load_content path/to/file.json

Safe to run more than once: singleton rows are updated, venues are matched by name,
events by kind (or kind + name when a kind repeats). Admin edits made later in /admin are kept unless the same
fields are in the file and you run this again.
"""
import json
import sys
from datetime import datetime
from pathlib import Path

from app.bootstrap import ensure_defaults
from app.database import SessionLocal
from app.models import CoupleDetails, Invitation, WeddingEvent, WeddingSettings, WeddingVenue


def _dt(v):
    return datetime.fromisoformat(v) if isinstance(v, str) else v


def load(path: Path) -> None:
    data = json.loads(path.read_text(encoding="utf-8"))
    with SessionLocal() as db:
        ensure_defaults(db)
        s = db.get(WeddingSettings, 1)
        for k, v in data.get("settings", {}).items():
            setattr(s, k, _dt(v) if k in ("wedding_date", "muhurtham_at") else v)
        c = db.get(CoupleDetails, 1)
        for k, v in data.get("couple", {}).items():
            setattr(c, k, v)
        inv = db.get(Invitation, 1)
        for k, v in data.get("invitation", {}).items():
            setattr(inv, k, v)

        venue_ids: dict[str, int] = {}
        venues_in = data.get("venues", [])
        if venues_in:
            existing = db.query(WeddingVenue).order_by(WeddingVenue.id).all()
            # reuse the empty default venue created by bootstrap
            blank = [v for v in existing if not v.name.strip() and not v.address.strip()]
            for item in venues_in:
                item = dict(item)
                key = item.pop("key")
                v = next((x for x in existing if x.name == item.get("name")), None) or (blank.pop(0) if blank else None)
                if v is None:
                    v = WeddingVenue(contacts=[])
                    db.add(v)
                for k, val in item.items():
                    setattr(v, k, val)
                db.flush()
                venue_ids[key] = v.id
            if any(i.get("is_primary") for i in venues_in):
                primary = next(venue_ids[i["key"]] for i in venues_in if i.get("is_primary"))
                for v in db.query(WeddingVenue):
                    v.is_primary = v.id == primary

        for item in data.get("events", []):
            item = dict(item)
            vkey = item.pop("venue", None)
            same_kind = db.query(WeddingEvent).filter_by(kind=item["kind"]).all()
            e = (
                same_kind[0]
                if len(same_kind) == 1
                else next((x for x in same_kind if x.name == item["name"]), None)
            )
            if e is None:
                e = WeddingEvent(name=item["name"])
                db.add(e)
            for k, val in item.items():
                setattr(e, k, _dt(val) if k in ("starts_at", "ends_at") else val)
            if vkey:
                e.venue_id = venue_ids.get(vkey)
        db.commit()
    print(f"Loaded wedding details from {path}")


if __name__ == "__main__":
    load(Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "content" / "wedding.json")
