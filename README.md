# KrishiAI — Digital Krishi Officer

KrishiAI is a multilingual farmer-assistant web application built with **React + Vite + Tailwind CSS + React Router** on the frontend and **Express + MongoDB + Google Gemini API** on the backend.

- **Live Frontend (Vercel):** https://krishi-ai-one-sage.vercel.app
- **Live Backend (Render):** https://krishiai-backend-d44a.onrender.com

---

## Key Features
- **Any-to-Any Multilingual UI & AI Chat (`/query`):**
  - Global header language selector supporting 12 languages (English, Hindi, Tamil, Telugu, Kannada, Marathi, Gujarati, Bengali, Punjabi, Malayalam, Odia, Urdu with RTL layout) and automatic `<html lang>` / `dir` sync.
  - Independent **Reply Language** (`Auto` or any target language, including custom languages) and **Mic Language** (`Web Speech API`), multi-turn conversation history, crop photo analysis, structured formatted responses, and hybrid read-aloud (script-aware `SpeechSynthesis` voice matching with automatic server-side `/api/tts` WAV fallback when the browser lacks a voice for that script).
- **Weather Forecast (`/weather`):** 7-day forecast, rain chance, humidity, wind, and weather alerts proxied via Express.
- **Mandi Prices (`/priceupdate`):** Proxied agricultural market rates with mobile cards + desktop table, client-side filtering, and a graceful **e-NAM / Agmarknet** fallback card when `MANDI_API_KEY` is not yet configured.
- **Agriculture News (`/news`):** India farming news proxied via Express with safe external link validation.
- **Government Schemes (`/schemes`) & Alerts (`/alerts`):** Curated Indian farmer welfare schemes and quick alerts hub.
- **Support & Feedback (`/support`):** Validated support ticket and farmer feedback forms persisted in MongoDB Atlas.

---

## Project Structure

```text
Krishi-Ai/
├── backend/
│   ├── models/
│   │   ├── Feedback.js
│   │   └── Support.js
│   ├── .env.example
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── public/              # favicon.svg, logo2.jpg, grass2.jpg, thumbnail.jpg, video2.mp4
│   ├── src/
│   │   ├── components/      # Layout, FormattedMessage, Feedback, TypingText
│   │   ├── context/         # LanguageContext
│   │   ├── i18n/            # translations
│   │   └── *.jsx            # App, Query, Alerts, Weather, Priceupdate, News, Schemes, Support
│   ├── .env.example
│   ├── vercel.json
│   └── vite.config.js
├── render.yaml
├── SECURITY.md
└── README.md
```

---

## API Endpoints & Authentication

| Method & Path | Auth | Rate Limit | Description |
| :--- | :--- | :--- | :--- |
| `GET /api/health` | Public | Exempt | Health check (`{"status":"ok"}`) |
| `POST /api/chat` | Public | 20 / 15 min per IP | Multilingual Gemini chat (text, history, optional 5 MB JPEG/PNG/WebP image) |
| `POST /api/tts` | Public | 15 / 15 min per IP | Server-side multilingual text-to-speech (`audio/wav`) fallback when browser lacks a native voice |
| `GET /api/weather` | Public | 100 / 15 min per IP | WeatherAPI proxy (`?location=...&days=1..7&lang=...`) |
| `GET /api/prices` | Public | 100 / 15 min per IP | data.gov.in Mandi proxy (`?limit=1..100&offset=0...`), returns `503` with `configured:false` if key unset |
| `GET /api/news` | Public | 100 / 15 min per IP | newsdata.io proxy (`?q=...&country=in`) |
| `POST /api/feedback` | Public | 15 / 15 min per IP | Submit validated feedback to MongoDB |
| `GET /api/feedback` | **Admin Key** | 100 / 15 min per IP | List feedback (`x-admin-key` or `Authorization: Bearer <ADMIN_API_KEY>`) |
| `POST /api/support` | Public | 15 / 15 min per IP | Submit validated support request to MongoDB |
| `GET /api/support` | **Admin Key** | 100 / 15 min per IP | List support tickets (`x-admin-key` or `Authorization: Bearer <ADMIN_API_KEY>`) |

---

## Security & Hardening Highlights
- **No secrets in browser:** All third-party API keys (`GEMINI_API_KEY`, `WEATHER_API_KEY`, `MANDI_API_KEY`, `NEWS_API_KEY`) stay strictly on the Express backend.
- **Admin authentication:** Protected endpoints (`GET /api/feedback`, `GET /api/support`) validate `ADMIN_API_KEY` using `crypto.timingSafeEqual`.
- **Upload validation:** `multer` restricts uploads to `1` file, max `5 MB`, allowed MIME types (`image/jpeg`, `image/png`, `image/webp`), plus server-side magic-byte signature verification.
- **Abuse & payload limits:** `helmet` security headers, `x-powered-by` disabled, `100 KB` JSON limit, bounded chat message (`2000` chars) & history (`10` turns / `12000` chars), strict CORS origin matching, and safe JSON error responses with no stack traces or upstream keys leaked.

---

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI, GEMINI_API_KEY, WEATHER_API_KEY, NEWS_API_KEY, ADMIN_API_KEY, CORS_ORIGIN
npm install
npm run dev
```
Runs on `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000
npm install
npm run dev
```
Runs on `http://localhost:5173`.

### Build Checks
```bash
cd backend && npm run build
cd ../frontend && npm run build
```

---

## Environment Variables

### Backend (`backend/.env` / Render)
- `NODE_ENV`: `development` or `production`
- `PORT`: `5000`
- `MONGO_URI`: MongoDB Atlas connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/krishiai?retryWrites=true&w=majority`)
- `CORS_ORIGIN`: Comma-separated allowed origins (e.g., `https://krishi-ai-one-sage.vercel.app,http://localhost:5173`)
- `GEMINI_API_KEY`: Google AI Studio Gemini API key
- `GEMINI_MODEL`: Optional override (defaults to `gemini-3.5-flash-lite` with fallback)
- `WEATHER_API_KEY`: WeatherAPI key
- `MANDI_API_KEY`: data.gov.in API key (optional; leaving as `your_data_gov_in_api_key_here` activates the e-NAM fallback card)
- `NEWS_API_KEY`: newsdata.io API key
- `ADMIN_API_KEY`: Strong random secret for protected admin endpoints (`GET /api/feedback`, `GET /api/support`)

### Frontend (`frontend/.env` / Vercel)
- `VITE_API_URL`: Backend URL with no trailing slash (e.g. `https://krishiai-backend-d44a.onrender.com`)

---

## Deployment Guide

1. **MongoDB Atlas:** Create a free M0 cluster, create a database user, allow network access (`0.0.0.0/0` for Render), and copy `MONGO_URI`.
2. **Backend on Render:** Connect the repo using `render.yaml` (Root Directory: `backend`, Build: `npm install`, Start: `npm start`, Health Check: `/api/health`) and fill in all backend environment variables.
3. **Frontend on Vercel:** Import the repo with Root Directory `frontend` (Framework: `Vite`), set `VITE_API_URL` to your Render URL, and deploy (SPA routes are handled by `frontend/vercel.json`).
4. **Connect CORS:** Add your Vercel URL to `CORS_ORIGIN` in Render's Environment settings.
