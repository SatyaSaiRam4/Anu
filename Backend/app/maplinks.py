"""Extract coordinates from Google Maps links (including short maps.app.goo.gl links)."""
from __future__ import annotations

import re
import urllib.parse
import urllib.request

ALLOWED_HOSTS = ("google.com", "google.co.in", "goo.gl", "maps.app.goo.gl", "g.co")

_PATTERNS = [
    re.compile(r"!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)"),               # place data (most precise)
    re.compile(r"@(-?\d+\.\d+),(-?\d+\.\d+)"),                     # /@lat,lng,zoom
    re.compile(r"[?&](?:q|query|ll|destination|daddr|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)"),
    re.compile(r"/maps/search/(-?\d+\.\d+),\+?(-?\d+\.\d+)"),
    re.compile(r"/maps/place/(-?\d+\.\d+),(-?\d+\.\d+)"),
]


def _host_ok(url: str) -> bool:
    host = (urllib.parse.urlparse(url).hostname or "").lower()
    return any(host == h or host.endswith("." + h) for h in ALLOWED_HOSTS)


def _find(text: str) -> tuple[float, float] | None:
    text = urllib.parse.unquote(text)
    for pat in _PATTERNS:
        m = pat.search(text)
        if m:
            lat, lng = float(m.group(1)), float(m.group(2))
            if -90 <= lat <= 90 and -180 <= lng <= 180:
                return lat, lng
    return None


def coords_from_link(url: str) -> tuple[float, float] | None:
    """Return (lat, lng) from a Google Maps URL, following short-link redirects."""
    url = url.strip()
    found = _find(url)
    if found:
        return found
    if not url.startswith("https://") or not _host_ok(url):
        return None
    # Follow redirects manually so every hop stays on Google hosts (no SSRF).
    for _ in range(5):
        req = urllib.request.Request(url, method="GET", headers={"User-Agent": "Mozilla/5.0 PelliVerse"})

        class NoRedirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, *a, **k):
                return None

        opener = urllib.request.build_opener(NoRedirect)
        try:
            resp = opener.open(req, timeout=8)
            body = resp.read(400_000).decode("utf-8", "ignore")
            return _find(resp.geturl()) or _find(body)
        except urllib.error.HTTPError as e:
            loc = e.headers.get("Location")
            if e.code in (301, 302, 303, 307, 308) and loc:
                url = urllib.parse.urljoin(url, loc)
                if not _host_ok(url):
                    return None
                found = _find(url)
                if found:
                    return found
                continue
            return None
        except Exception:
            return None
    return None
