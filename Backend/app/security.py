"""Admin session auth and simple in-memory rate limiting."""
from __future__ import annotations

import hashlib
import hmac
import secrets
import threading
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from app import config
from app.database import get_db
from app.models import AdminSession

COOKIE_NAME = "pv_admin"
CSRF_HEADER = "x-pelliverse"


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def ip_hash(request: Request) -> str:
    return _hash("pv-ip:" + client_ip(request))[:32]


def verify_access_token(token: str) -> bool:
    expected = config.ADMIN_ACCESS_TOKEN
    if not expected or len(expected) < 24 or not token:
        return False
    return hmac.compare_digest(token.encode(), expected.encode())


def create_session(db: Session, response: Response, user_agent: str) -> None:
    raw = secrets.token_urlsafe(32)
    expires = datetime.now(timezone.utc) + timedelta(days=config.ADMIN_SESSION_DAYS)
    db.add(AdminSession(token_hash=_hash(raw), expires_at=expires, user_agent=user_agent[:300]))
    db.commit()
    response.set_cookie(
        COOKIE_NAME,
        raw,
        max_age=config.ADMIN_SESSION_DAYS * 86400,
        httponly=True,
        secure=config.COOKIE_SECURE,
        samesite=config.COOKIE_SAMESITE,  # type: ignore[arg-type]
        path="/",
    )


def end_session(db: Session, request: Request, response: Response) -> None:
    raw = request.cookies.get(COOKIE_NAME)
    if raw:
        db.query(AdminSession).filter(AdminSession.token_hash == _hash(raw)).update({"revoked": True})
        db.commit()
    response.delete_cookie(COOKIE_NAME, path="/", secure=config.COOKIE_SECURE, samesite=config.COOKIE_SAMESITE)  # type: ignore[arg-type]


def require_admin(request: Request, db: Session = Depends(get_db)) -> AdminSession:
    raw = request.cookies.get(COOKIE_NAME)
    if not raw:
        raise HTTPException(401, "Admin session required.")
    sess = db.query(AdminSession).filter(AdminSession.token_hash == _hash(raw)).first()
    now = datetime.now(timezone.utc)
    if not sess or sess.revoked or sess.expires_at < now:
        raise HTTPException(401, "Admin session expired.")
    # CSRF defence: state-changing requests must carry a custom header,
    # which browsers never attach to cross-site form posts.
    if request.method not in ("GET", "HEAD", "OPTIONS") and request.headers.get(CSRF_HEADER) != "1":
        raise HTTPException(403, "Missing request header.")
    if not sess.last_seen_at or (now - sess.last_seen_at).total_seconds() > 300:
        sess.last_seen_at = now
        db.commit()
    return sess


class RateLimiter:
    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, key: str, limit: int, window_s: int) -> None:
        now = time.monotonic()
        with self._lock:
            q = self._hits[key]
            while q and now - q[0] > window_s:
                q.popleft()
            if len(q) >= limit:
                retry = int(window_s - (now - q[0])) + 1
                raise HTTPException(429, f"Too many requests. Please try again in {retry} seconds.")
            q.append(now)
            if len(self._hits) > 20000:  # keep memory bounded
                for k in list(self._hits)[:5000]:
                    if not self._hits[k]:
                        del self._hits[k]


limiter = RateLimiter()


def rate_limit(name: str, limit: int, window_s: int):
    def dep(request: Request) -> None:
        limiter.check(f"{name}:{client_ip(request)}", limit, window_s)

    return dep
