# PelliVerse – A Celebration of Togetherness

A Telugu wedding website in a dark “midnight peacock” style: velvet-curtain intro, gold-foil invitation, the invitation film, a celebrations timeline with live status and add-to-calendar, multiple venues on a map with the guest's **live distance**, photo gallery, guest blessings with a live wishes wall, a `/live` screen for the venue TV, and a simple private admin dashboard.

| Part | Stack |
| --- | --- |
| Frontend (`frontend/`) | React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, GSAP, Lucide |
| Backend (`Backend/`) | FastAPI, SQLAlchemy 2, Alembic, PostgreSQL, WebSockets |
| Media | Cloudinary (optional) – otherwise stored in PostgreSQL |
| Hosting | Vercel (frontend) · Render (backend) · Supabase/Neon (PostgreSQL) |

## Routes

| Route | What it is |
| --- | --- |
| `/` | Home – hero, countdown, and a preview of every section |
| `/invitation` | Full invitation, video, download & WhatsApp share |
| `/location` | Every venue on a map, “Show my distance” (live, stays on the phone), directions, contacts, parking |
| `/gallery` | Categorised gallery, lightbox (swipe/zoom), guest photo uploads |
| `/wishes` | Blessing form (camera supported) + live wishes wall |
| `/live` | Full-screen wishes display for a TV/projector, with QR code |
| `/admin` | Private dashboard (not linked anywhere on the site) |

## Admin access

There is no username/password. Open the private link once:

```
https://<your-site>/admin?token=<ADMIN_ACCESS_TOKEN>
```

The backend checks the token, sets an HttpOnly session cookie (30 days), and the page removes the token from the address bar. Anyone with the link can manage the site — share it only with the people running the wedding site. To revoke all access, change `ADMIN_ACCESS_TOKEN` on Render (existing sessions keep working until they expire; delete rows from `admin_sessions` to end them immediately).

**Before publishing**, fill in the couple, Muhurtham & events, venues (pin each one on the map) and invitation in the admin, then use the checklist on the admin *Home* screen. Until published, guests see a small "Preview" label.

The header switch **English / తెలుగు** chooses which language you are typing in; under each field you can see whether the other language is filled in.

### Pinning a venue

*Venues & Map → tap a venue → Pin on the map*, then any of:

1. search the village or place name (OpenStreetMap search, sent from your browser),
2. stand at the venue and tap **Use my current location**,
3. paste a Google Maps share link (the backend reads the coordinates from it),

and drag the pin to the exact spot. Guests see their live distance only for pinned venues; others get an "Open in Google Maps" search link. Maps use free OpenStreetMap tiles (no API key); the guest's position is used only in their browser and never sent to the server.

## Wedding content

`Backend/content/wedding.json` holds the details transcribed from the invitation video (names, parents, Muhurtham, feast, places). Load it into a database with:

```bash
cd Backend
python -m app.load_content            # uses DATABASE_URL; safe to run again
```

It updates the existing rows (matched by venue name and event type/name) instead of adding duplicates. Anything not in the video (Haldi, Mehendi, map pins, contacts) is added in the admin.

## Local development

### Option A – Docker (everything included)

```bash
docker compose up --build
```

- Site: http://localhost:5173
- Admin: http://localhost:5173/admin?token=local-dev-admin-token-change-me
- Live screen: http://localhost:5173/live

The API container runs migrations and loads clearly-marked **sample data** (`python -m app.seed --sample`).

### Option B – Manual

Backend:

```bash
cd Backend
python -m venv myenv && source myenv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # fill in DATABASE_URL and ADMIN_ACCESS_TOKEN; COOKIE_SECURE=false for http
alembic upgrade head
python -m app.seed          # defaults only; add --sample for demo content (never on production)
uvicorn app.main:app --reload --port 8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev                 # proxies /api and /ws to http://127.0.0.1:8000 (VITE_DEV_API to change)
```

## Environment variables

Backend (`Backend/.env`, or Render → Environment):

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | Percent-encode special characters in the password (`#` → `%23`) |
| `ADMIN_ACCESS_TOKEN` | yes | 24+ random characters: `python -c "import secrets; print(secrets.token_urlsafe(32))"` |
| `CORS_ORIGINS` | no | Comma-separated frontend URLs (only needed for direct cross-origin calls) |
| `COOKIE_SECURE` | no | `true` (default) in production, `false` for local http |
| `CLOUDINARY_URL` | no | `cloudinary://key:secret@cloud`. Without it, uploads are stored in PostgreSQL |
| `MAX_IMAGE_MB` / `MAX_VIDEO_MB` / `MAX_AUDIO_MB` | no | Upload limits (15 / 60 / 20) |

Frontend (Vercel → Environment Variables):

| Variable | Notes |
| --- | --- |
| `VITE_WS_URL` | `wss://<render-service>.onrender.com/ws/wishes` — needed for live updates |
| `VITE_SITE_URL` | Optional; auto-detected on Vercel. Used for link-preview tags |

## Deployment

### Backend on Render

- **Root Directory:** `Backend`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Environment:** `DATABASE_URL`, `ADMIN_ACCESS_TOKEN` (+ `CLOUDINARY_URL` if used)
- Health check path: `/health/db`

Migrations run automatically on every deploy. Free Render instances sleep when idle; the first visit after a pause can take ~50 s. Upgrade the instance (or keep it warm) for the wedding day, especially for the `/live` screen.

### Frontend on Vercel

- Import the GitHub repo, **Root Directory:** `frontend`, framework **Vite** (build `npm run build`, output `dist`).
- Set `VITE_WS_URL` (see above).
- `frontend/vercel.json` proxies `/api/*` to the Render backend, so the admin cookie is first-party and works on iPhone Safari. **If the Render URL changes, update it in `vercel.json`.**

### Database

Any PostgreSQL works (Supabase, Neon, Render Postgres). The schema lives in `Backend/alembic/versions/`. Tables: `wedding_settings`, `couple_details`, `wedding_events`, `wedding_venues`, `invitations`, `gallery_categories`, `gallery_images`, `guest_wishes`, `guest_uploads`, `admin_sessions`, `website_analytics`, `media_files`.

## API

Public: `GET /api/site` (everything in one call), `GET /api/wedding`, `/api/couple`, `/api/events`, `/api/venue`, `/api/venues`, `/api/gallery`, `/api/wishes`, `POST /api/wishes`, `POST /api/guest-uploads`, `POST /api/analytics/visit`, `GET /api/media/{id}`, WebSocket `/ws/wishes`.

Admin (session cookie + `X-PelliVerse: 1` header on writes): `GET /api/admin/dashboard`, `PUT /api/admin/couple|wedding|venue|settings|invitation`, venues, events and categories CRUD, `POST /api/admin/resolve-map` (Google Maps link → coordinates), `POST /api/admin/gallery`, `PATCH /api/admin/gallery/{id}`, `POST /api/admin/gallery/reorder`, `POST /api/admin/gallery/{id}/hero`, `DELETE /api/admin/gallery/{id}`, guest-upload approve/reject/delete, `PATCH /api/admin/wishes/{id}/approve|reject|feature`, `DELETE /api/admin/wishes/{id}`, `GET /api/admin/wishes/export.csv`, `POST /api/admin/media`.

Interactive docs: `https://<backend>/docs`.

## Security notes

- Admin token is compared in constant time, exchanged for a random session token stored hashed (SHA-256) in `admin_sessions`.
- Admin writes require a custom header (CSRF defence); cookies are HttpOnly, Secure, SameSite=Lax.
- Public POSTs are rate-limited per IP and include a honeypot field. Wishes and guest photos are moderated before they appear (wishes can be set to auto-approve).
- Uploaded images are re-encoded server-side (EXIF stripped, resized to ≤2000 px WebP + 640 px thumbnail); video/audio types are verified by file signature.
- No secrets are shipped to the browser.

---

Made with love for our family.
