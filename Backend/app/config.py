"""Runtime configuration, read from environment variables (.env locally)."""
import os

from dotenv import load_dotenv

load_dotenv()


def _bool(name: str, default: bool) -> bool:
    val = os.getenv(name)
    if val is None:
        return default
    return val.strip().lower() in {"1", "true", "yes", "on"}


DATABASE_URL = os.environ.get("DATABASE_URL", "")
if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL is not set. Add it to Backend/.env locally or to the "
        "service's environment variables on Render."
    )

# Secret used to open /admin. Share the link https://<site>/admin?token=<this>
ADMIN_ACCESS_TOKEN = os.getenv("ADMIN_ACCESS_TOKEN", "")

# Comma-separated list of allowed browser origins (frontend URLs).
CORS_ORIGINS = [
    o.strip()
    for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if o.strip()
]

# Cookies must be Secure in production (HTTPS). Off for local http development.
COOKIE_SECURE = _bool("COOKIE_SECURE", True)
# "lax" when the frontend proxies /api (Vercel rewrites); "none" if calling cross-site.
COOKIE_SAMESITE = os.getenv("COOKIE_SAMESITE", "lax").lower()
ADMIN_SESSION_DAYS = int(os.getenv("ADMIN_SESSION_DAYS", "30"))

# Optional Cloudinary. If unset, uploads are stored in PostgreSQL.
CLOUDINARY_URL = os.getenv("CLOUDINARY_URL", "")

# Public URL of the backend, used to build absolute media URLs. Empty = relative.
PUBLIC_API_URL = os.getenv("PUBLIC_API_URL", "").rstrip("/")

MAX_IMAGE_MB = int(os.getenv("MAX_IMAGE_MB", "15"))
MAX_VIDEO_MB = int(os.getenv("MAX_VIDEO_MB", "60"))
MAX_AUDIO_MB = int(os.getenv("MAX_AUDIO_MB", "20"))
