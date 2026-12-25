import asyncio
import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, Request, WebSocket, WebSocketDisconnect
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from app import config
from app.bootstrap import ensure_defaults
from app.load_content import load as load_content
from app.database import SessionLocal, get_db
from app.realtime import hub
from app.routers import admin, media, public

log = logging.getLogger("pelliverse")
CONTENT_FILE = Path(__file__).resolve().parent.parent / "content" / "wedding.json"


@asynccontextmanager
async def lifespan(_: FastAPI):
    try:
        with SessionLocal() as db:
            ensure_defaults(db)
    except Exception:  # tables may not exist before the first migration
        log.exception("Could not ensure default rows; run `alembic upgrade head`.")
    # There is no admin screen: content/wedding.json is the source of the wedding
    # details, so load it on every start (safe to repeat; it updates in place).
    try:
        load_content(CONTENT_FILE)
    except Exception:
        log.exception("Could not load %s", CONTENT_FILE)
    yield


app = FastAPI(title="PelliVerse API", lifespan=lifespan)

app.add_middleware(GZipMiddleware, minimum_size=1024)
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "X-PelliVerse"],
)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "no-referrer")
    if request.url.path.startswith("/api/admin"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError):
    first = exc.errors()[0] if exc.errors() else {}
    field = ".".join(str(p) for p in first.get("loc", [])[1:]) or "input"
    return JSONResponse(
        status_code=422,
        content={"detail": f"{field}: {first.get('msg', 'invalid value')}", "errors": exc.errors()},
    )


@app.exception_handler(Exception)
async def unhandled(_: Request, exc: Exception):
    log.exception("Unhandled error", exc_info=exc)
    return JSONResponse(status_code=500, content={"detail": "Something went wrong. Please try again."})


app.include_router(public.router)
app.include_router(admin.router)
app.include_router(media.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "pelliverse-api"}


# For uptime monitors (UptimeRobot sends HEAD by default): checks the database too,
# so a ping also keeps the Render service and the Supabase database awake.
@app.api_route("/health", methods=["GET", "HEAD"])
@app.api_route("/health/db", methods=["GET", "HEAD"])
def db_health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"database": "connected"}


@app.websocket("/ws/wishes")
async def ws_wishes(ws: WebSocket):
    # Public, read-only feed of already-approved wishes: no origin restriction needed.
    await hub.connect(ws)
    try:
        while True:
            # Clients send "ping" periodically; reply so proxies keep the socket open.
            msg = await asyncio.wait_for(ws.receive_text(), timeout=120)
            if msg == "ping":
                await ws.send_text('{"type":"pong"}')
    except (WebSocketDisconnect, asyncio.TimeoutError):
        pass
    except Exception:
        pass
    finally:
        hub.disconnect(ws)
