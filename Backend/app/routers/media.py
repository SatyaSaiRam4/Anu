"""Serves files stored in PostgreSQL (when Cloudinary is not configured)."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import MediaFile

router = APIRouter(tags=["media"])

CACHE = "public, max-age=31536000, immutable"


@router.get("/api/media/{media_id}")
def get_media(media_id: uuid.UUID, request: Request, db: Session = Depends(get_db)):
    m = db.get(MediaFile, media_id)
    if not m:
        raise HTTPException(404, "File not found.")
    data, total = m.data, m.size
    headers = {"Cache-Control": CACHE, "Accept-Ranges": "bytes", "ETag": f'"{media_id}"'}
    if request.headers.get("if-none-match") == f'"{media_id}"':
        return Response(status_code=304, headers=headers)

    rng = request.headers.get("range", "")
    if rng.startswith("bytes="):
        try:
            start_s, end_s = rng[6:].split(",")[0].split("-")
            if start_s:
                start = int(start_s)
                end = int(end_s) if end_s else total - 1
            else:  # suffix range: last N bytes
                start = max(total - int(end_s), 0)
                end = total - 1
            end = min(end, total - 1)
            if start > end or start >= total:
                raise ValueError
        except ValueError:
            return Response(status_code=416, headers={"Content-Range": f"bytes */{total}"})
        headers["Content-Range"] = f"bytes {start}-{end}/{total}"
        return Response(data[start : end + 1], status_code=206, media_type=m.content_type, headers=headers)
    return Response(data, media_type=m.content_type, headers=headers)
