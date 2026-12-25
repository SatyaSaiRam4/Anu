"""Media storage: Cloudinary when CLOUDINARY_URL is set, otherwise PostgreSQL."""
from __future__ import annotations

import io
import uuid
from dataclasses import dataclass

from fastapi import HTTPException, UploadFile
from PIL import Image, ImageOps, UnidentifiedImageError
from sqlalchemy.orm import Session

from app import config
from app.models import MediaFile

Image.MAX_IMAGE_PIXELS = 60_000_000  # guard against decompression bombs

_cloudinary_ready = False
if config.CLOUDINARY_URL:
    import cloudinary
    import cloudinary.uploader

    cloudinary.config(cloudinary_url=config.CLOUDINARY_URL, secure=True)
    _cloudinary_ready = True

MEDIA_PREFIX = "/api/media/"

VIDEO_TYPES = {"video/mp4", "video/webm", "video/quicktime"}
AUDIO_TYPES = {"audio/mpeg", "audio/mp3", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/ogg", "audio/wav", "audio/x-wav", "audio/webm"}


@dataclass
class StoredImage:
    url: str
    thumb_url: str
    width: int
    height: int


@dataclass
class StoredFile:
    url: str
    content_type: str


async def read_limited(upload: UploadFile, max_mb: int) -> bytes:
    limit = max_mb * 1024 * 1024
    buf = bytearray()
    while chunk := await upload.read(1024 * 1024):
        buf.extend(chunk)
        if len(buf) > limit:
            raise HTTPException(413, f"File is too large (max {max_mb} MB).")
    if not buf:
        raise HTTPException(400, "Empty file.")
    return bytes(buf)


def _encode(img: Image.Image, max_side: int, quality: int) -> tuple[bytes, int, int]:
    im = img.copy()
    im.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
    out = io.BytesIO()
    im.save(out, format="WEBP", quality=quality, method=4)
    return out.getvalue(), im.width, im.height


def process_image(data: bytes) -> tuple[bytes, bytes, int, int]:
    """Validate an image, fix its orientation, and return (full, thumb, w, h) as WebP."""
    try:
        img = Image.open(io.BytesIO(data))
        img.verify()
        img = Image.open(io.BytesIO(data))
        img = ImageOps.exif_transpose(img)
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise HTTPException(400, "That file is not a supported image.")
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGBA" if "A" in img.getbands() else "RGB")
    # kept small on purpose: many guests upload photos and storage is limited
    full, w, h = _encode(img, 1280, 74)
    thumb, _, _ = _encode(img, 480, 66)
    return full, thumb, w, h


def _sniff_av(data: bytes, declared: str, kind: str) -> str:
    head = data[:16]
    if kind == "video":
        if head[4:8] == b"ftyp":
            return "video/quicktime" if head[8:10] == b"qt" else "video/mp4"
        if head[:4] == b"\x1a\x45\xdf\xa3":
            return "video/webm"
    else:
        if head[:3] == b"ID3" or head[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2"):
            return "audio/mpeg"
        if head[4:8] == b"ftyp":
            return "audio/mp4"
        if head[:4] == b"OggS":
            return "audio/ogg"
        if head[:4] == b"RIFF":
            return "audio/wav"
        if head[:4] == b"\x1a\x45\xdf\xa3":
            return "audio/webm"
    raise HTTPException(400, f"Unsupported {kind} format.")


def _media_url(media_id: uuid.UUID) -> str:
    return f"{config.PUBLIC_API_URL}{MEDIA_PREFIX}{media_id}"


def _store_db(db: Session, data: bytes, content_type: str) -> str:
    m = MediaFile(content_type=content_type, size=len(data), data=data)
    db.add(m)
    db.flush()
    return _media_url(m.id)


def _store_cloudinary(data: bytes, resource_type: str) -> str:
    res = cloudinary.uploader.upload(
        io.BytesIO(data), resource_type=resource_type, folder="pelliverse"
    )
    return res["secure_url"]


def store_image(db: Session, data: bytes) -> StoredImage:
    full, thumb, w, h = process_image(data)
    if _cloudinary_ready:
        url = _store_cloudinary(full, "image")
        thumb_url = url.replace("/upload/", "/upload/c_limit,w_480,q_auto,f_auto/", 1)
        return StoredImage(url, thumb_url, w, h)
    return StoredImage(_store_db(db, full, "image/webp"), _store_db(db, thumb, "image/webp"), w, h)


def store_av(db: Session, data: bytes, declared: str, kind: str) -> StoredFile:
    ctype = _sniff_av(data, declared, kind)
    if _cloudinary_ready:
        # Cloudinary stores audio under the "video" resource type.
        return StoredFile(_store_cloudinary(data, "video"), ctype)
    return StoredFile(_store_db(db, data, ctype), ctype)


def delete_media(db: Session, *urls: str) -> None:
    """Best-effort removal of DB-stored media referenced by URL."""
    for url in urls:
        if not url or MEDIA_PREFIX not in url:
            continue
        try:
            media_id = uuid.UUID(url.rsplit("/", 1)[-1])
        except ValueError:
            continue
        db.query(MediaFile).filter(MediaFile.id == media_id).delete()
