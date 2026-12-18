# Security Policy & Architecture

## Secret Handling
- Never commit `.env` files or API keys. Only `.env.example` templates are tracked in Git.
- All third-party API keys (`GEMINI_API_KEY`, `WEATHER_API_KEY`, `MANDI_API_KEY`, `NEWS_API_KEY`) are read exclusively by the Express server (`backend/index.js`).
- The frontend (`frontend/`) holds only `VITE_API_URL`.

## Authentication & Access Control
- `GET /api/feedback` and `GET /api/support` require `ADMIN_API_KEY` passed in either `x-admin-key` or `Authorization: Bearer <key>`, verified with constant-time comparison (`crypto.timingSafeEqual`).
- Missing credentials return `401`; invalid credentials return `403`; unconfigured server admin key returns `503`.

## Input, Upload & Abuse Protection
- **CORS:** Restricted to explicit origins listed in `CORS_ORIGIN` (trailing slashes normalized; non-matching browser origins receive `403`).
- **Rate Limiting (`express-rate-limit`):**
  - `POST /api/chat`: `20` requests per 15 minutes per IP.
  - `POST /api/tts`: `15` requests per 15 minutes per IP (capped at `1200` characters).
  - `POST /api/feedback` & `POST /api/support`: `15` requests per 15 minutes per IP.
  - Other `/api/*` endpoints (excluding `/api/health`): `100` requests per 15 minutes per IP.
- **Image Uploads (`POST /api/chat`):** Maximum `1` file, `5 MB` cap, MIME allowlist (`image/jpeg`, `image/png`, `image/webp`), and binary magic-byte header verification.
- **Payload & Prompt Caps:** `100 KB` JSON limit; `/api/chat` caps `message` at `2000` chars and `history` at `10` turns / `12000` chars.
- **Error Handling:** Centralized Express error middleware strips stack traces, internal error details, and upstream URLs/keys from all client responses.
- **External Links:** `News.jsx` validates external article/image URLs to allow only `http:` and `https:` protocols.
