# KrishiAI — Digital Krishi Officer

KrishiAI is a multilingual farmer-assistant web application built with **React + Vite + Tailwind CSS + React Router** on the frontend and **Express + MongoDB + Gemini API** on the backend.

## Features
- **AI Query Assistant (`/query`)**: Text, voice, and crop-image chat powered by Gemini on the backend.
- **Weather (`/weather`)**: 7-day forecast and weather alerts via WeatherAPI.
- **Mandi Prices (`/priceupdate`)**: Live agricultural market prices from data.gov.in.
- **Agriculture News (`/news`)**: India farming news via newsdata.io.
- **Government Schemes (`/schemes`)**: Curated farmer welfare schemes.
- **Alerts Hub (`/alerts`)**: Quick access to weather, schemes, and mandi prices.
- **Support & Feedback (`/support`)**: Contact support and submit farmer feedback stored in MongoDB.

---

## Project Structure

```text
Krishi-Ai/
├── backend/          # Express + MongoDB + Gemini API proxy
├── frontend/         # React + Vite + Tailwind CSS
├── render.yaml       # Render blueprint for backend
└── README.md
```

---

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env with MONGO_URI, GEMINI_API_KEY, WEATHER_API_KEY, MANDI_API_KEY, NEWS_API_KEY, ADMIN_API_KEY, and CORS_ORIGIN
npm install
npm run dev
```
The backend runs on `http://localhost:5000` by default.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
# Edit .env with VITE_API_URL (default: http://localhost:5000)
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.

### Production Build (Frontend)
```bash
cd frontend
npm run build
npm run preview
```

---

## Deployment Guide

### 1. MongoDB Atlas
1. Create a free cluster in MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for Render or your specific outbound IPs).
3. Copy the connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/krishiai?retryWrites=true&w=majority`).

### 2. Backend on Render
1. Create a **New Web Service** connected to this repository (or use `render.yaml`).
2. Set **Root Directory** to `backend`.
3. **Build Command**: `npm install`
4. **Start Command**: `npm start`
5. Set Environment Variables in Render:
   - `NODE_ENV`: `production`
   - `PORT`: `5000` (Render also injects `PORT` automatically)
   - `MONGO_URI`: Your MongoDB Atlas connection string
   - `CORS_ORIGIN`: Your Vercel frontend URL (e.g. `https://krishi-ai.vercel.app`)
   - `GEMINI_API_KEY`: Your Google Gemini API key
   - `WEATHER_API_KEY`: Your WeatherAPI key
   - `MANDI_API_KEY`: Your data.gov.in API key
   - `NEWS_API_KEY`: Your newsdata.io API key
   - `ADMIN_API_KEY`: A strong random secret for `GET /api/feedback`

### 3. Frontend on Vercel
1. Import this repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. **Framework Preset**: `Vite` (`npm run build`, output `dist`).
4. Set Environment Variables in Vercel:
   - `VITE_API_URL`: Your Render backend URL (e.g. `https://krishiai-backend.onrender.com`)
