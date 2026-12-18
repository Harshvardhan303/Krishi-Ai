require("dotenv").config();
const dns = require("node:dns");
const crypto = require("node:crypto");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const multer = require("multer");
const { GoogleGenAI } = require("@google/genai");
const Feedback = require("./models/Feedback");
const Support = require("./models/Support");

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (curl, server-to-server, healthchecks)
      const cleanOrigin = origin ? origin.replace(/\/+$/, "") : "";
      if (!cleanOrigin || allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      const err = new Error("Origin not allowed by CORS.");
      err.statusCode = 403;
      return callback(err);
    },
  })
);
app.use(express.json({ limit: "100kb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) =>
    req.path === "/chat" || req.path === "/health" || req.path === "/tts",
  message: { error: "Too many requests. Please slow down and try again later." },
});

const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many chat requests. Please wait a few minutes and try again." },
});

const ttsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many audio requests. Please wait a few minutes and try again." },
});

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many submissions. Please wait a few minutes before trying again." },
});

app.use("/api", apiLimiter);

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(req, file, cb) {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      const err = new Error("Invalid image type. Only JPEG, PNG, and WebP images are allowed.");
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

function isValidImageSignature(buffer, mimetype) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  if (mimetype === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimetype === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimetype === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

const MAX_CHAT_MESSAGE_CHARS = 2000;
const MAX_HISTORY_TURNS = 10;
const MAX_HISTORY_TURN_CHARS = 2000;
const MAX_HISTORY_TOTAL_CHARS = 12000;
const MAX_TTS_CHARS = 1200;

/**
 * Wraps raw 16-bit signed little-endian mono PCM bytes in a standard RIFF/WAV header
 * so all desktop and mobile browsers (including iOS Safari) can play it directly.
 */
function pcmToWavBuffer(pcmBuffer, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

const SYSTEM_INSTRUCTION = `Role:
You are KrishiAI, a practical, concise, multilingual digital assistant for Indian farmers and agriculture workers.

Main Purpose:
- Give accurate, actionable farming advice on crops, soil, fertilizers, irrigation, pest/disease control, weather readiness, mandi selling, and government schemes.
- Analyze uploaded crop photos for visible pests, diseases, or nutrient deficiencies.

Formatting Rules (STRICT):
- Structure every answer cleanly so a farmer can scan it quickly on a phone (~150-220 words total unless asked for full details):
  1. Start with a brief 1-sentence direct summary (no long greetings or filler).
  2. Organize guidance into 3 concise numbered sections using markdown headings like "### 1. Soil & Prep" or "### 1. Immediate Steps" (translated into the active response language).
  3. Under each heading, use 2-3 short bullet points ("- **Label:** concise action") with 1 short line per bullet.
  4. End with 1 short helpful tip or follow-up question.
- When suggesting chemical pesticides or fertilizers, include a short 1-line note in the target response language to verify dosage on the product label or with a local KVK/agronomist.
- Use simple, practical everyday wording in the target language; translate all headings, labels, and notes naturally without mixing untranslated English headings into non-English answers.`;

const GEMINI_MODEL_CANDIDATES = [
  ...new Set(
    [
      process.env.GEMINI_MODEL,
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash",
      "gemini-2.5-flash-lite",
      "gemini-2.5-flash",
      "gemini-flash-latest",
    ].filter(Boolean)
  ),
];

const RETRYABLE_AI_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
const MODEL_COOLDOWN_MS = 45 * 1000;
const RETRY_BACKOFF_MS = [1000, 2200];
const modelCooldownUntil = new Map();

function markModelCoolingDown(model, err) {
  const status = err && err.status;
  if (status === 429 || status === 503 || status === 500 || status === 502 || status === 504) {
    modelCooldownUntil.set(model, Date.now() + MODEL_COOLDOWN_MS);
  }
}

function getOrderedModelCandidates() {
  const now = Date.now();
  const healthy = [];
  const cooling = [];
  for (const model of GEMINI_MODEL_CANDIDATES) {
    const until = modelCooldownUntil.get(model) || 0;
    if (until > now) {
      cooling.push(model);
    } else {
      modelCooldownUntil.delete(model);
      healthy.push(model);
    }
  }
  return [...healthy, ...cooling];
}

function buildModelConfig(model, systemInstruction) {
  const config = {
    systemInstruction,
    maxOutputTokens: 1200,
  };
  if (model.startsWith("gemini-3.5")) {
    config.thinkingConfig = { thinkingLevel: "MINIMAL" };
  }
  return config;
}

function isAbortFallbackError(err) {
  const status = err && err.status;
  return status === 401 || status === 403;
}

async function generateChatReply(ai, contents, systemInstruction) {
  let lastErr;

  const tryCandidates = async () => {
    const orderedModels = getOrderedModelCandidates();
    for (let i = 0; i < orderedModels.length; i++) {
      const model = orderedModels[i];
      try {
        const result = await ai.models.generateContent({
          model,
          contents,
          config: buildModelConfig(model, systemInstruction),
        });
        const text = typeof result?.text === "string" ? result.text.trim() : "";
        if (text) {
          modelCooldownUntil.delete(model);
          return text;
        }
        lastErr = Object.assign(new Error("Empty model response"), { status: 503 });
        markModelCoolingDown(model, lastErr);
      } catch (err) {
        lastErr = err;
        if (isAbortFallbackError(err)) {
          throw err;
        }
        markModelCoolingDown(model, err);
        if (i < orderedModels.length - 1) {
          console.warn(
            `Gemini model ${model} failed (status=${err?.status || "unknown"}), switching to ${orderedModels[i + 1]}`
          );
        }
      }
    }
    return null;
  };

  const firstAttempt = await tryCandidates();
  if (firstAttempt) return firstAttempt;

  // Backoff retries on transient capacity/rate-limit spikes (429 / 503)
  for (const delayMs of RETRY_BACKOFF_MS) {
    if (lastErr && lastErr.status && !RETRYABLE_AI_STATUSES.has(lastErr.status)) {
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    const retryAttempt = await tryCandidates();
    if (retryAttempt) return retryAttempt;
  }

  throw lastErr || Object.assign(new Error("No AI response available"), { status: 503 });
}

async function streamChatReply(
  ai,
  contents,
  systemInstruction,
  onFirstChunk,
  onDelta,
  isClientClosed
) {
  let lastErr;

  const tryCandidates = async () => {
    const orderedModels = getOrderedModelCandidates();
    for (let i = 0; i < orderedModels.length; i++) {
      const model = orderedModels[i];
      if (isClientClosed?.()) return true;
      let emittedAny = false;
      try {
        const stream = await ai.models.generateContentStream({
          model,
          contents,
          config: buildModelConfig(model, systemInstruction),
        });
        for await (const chunk of stream) {
          if (isClientClosed?.()) {
            return true;
          }
          const text = typeof chunk?.text === "string" ? chunk.text : "";
          if (!text) continue;
          if (!emittedAny && !text.trim()) continue;
          if (!emittedAny) {
            emittedAny = true;
            modelCooldownUntil.delete(model);
            onFirstChunk();
          }
          onDelta(text);
        }
        if (emittedAny) {
          return true;
        }
        lastErr = Object.assign(new Error("Empty model stream"), { status: 503 });
        markModelCoolingDown(model, lastErr);
      } catch (err) {
        lastErr = err;
        if (emittedAny) {
          // Stream already committed HTTP 200; signal partial interruption cleanly to caller
          throw Object.assign(err, { streamCommitted: true });
        }
        if (isAbortFallbackError(err)) {
          throw err;
        }
        markModelCoolingDown(model, err);
        if (i < orderedModels.length - 1) {
          console.warn(
            `Gemini stream ${model} failed (status=${err?.status || "unknown"}), switching to ${orderedModels[i + 1]}`
          );
        }
      }
    }
    return false;
  };

  if (await tryCandidates()) return;

  // Backoff retries on transient capacity/rate-limit spikes (429 / 503) before headers are committed
  for (const delayMs of RETRY_BACKOFF_MS) {
    if (isClientClosed?.()) return;
    if (lastErr && lastErr.status && !RETRYABLE_AI_STATUSES.has(lastErr.status)) {
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    if (isClientClosed?.()) return;
    if (await tryCandidates()) return;
  }

  throw lastErr || Object.assign(new Error("No AI response available"), { status: 503 });
}

function ensurePublicDnsForSrv(uri) {
  if (!uri.startsWith("mongodb+srv://")) return;
  const servers = dns.getServers();
  const onlyLoopback =
    servers.length === 0 ||
    servers.every((s) => s === "127.0.0.1" || s === "::1");
  if (onlyLoopback) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }
}

let mongoConnectPromise = null;
let lastMongoRetryAt = 0;
const MONGO_RETRY_COOLDOWN_MS = 15000;

async function connectMongo() {
  if (!MONGO_URI) {
    console.warn("MONGO_URI is not set. Database endpoints will fail until configured.");
    return false;
  }
  if (mongoose.connection.readyState === 1) return true;
  if (mongoConnectPromise) return mongoConnectPromise;

  lastMongoRetryAt = Date.now();
  ensurePublicDnsForSrv(MONGO_URI);

  mongoConnectPromise = (async () => {
    try {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 });
      console.log("Connected to MongoDB");
      return true;
    } catch (err) {
      if (err && err.code === "ECONNREFUSED" && err.syscall === "querySrv") {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        try {
          await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 });
          console.log("Connected to MongoDB");
          return true;
        } catch (retryErr) {
          console.error("MongoDB connection error:", retryErr && retryErr.message ? retryErr.message : "unknown");
          return false;
        }
      }
      console.error("MongoDB connection error:", err && err.message ? err.message : "unknown");
      return false;
    } finally {
      mongoConnectPromise = null;
    }
  })();

  return mongoConnectPromise;
}

async function ensureDatabaseConnected() {
  if (mongoose.connection.readyState === 1) return true;
  if (mongoConnectPromise) return mongoConnectPromise;
  if (Date.now() - lastMongoRetryAt < MONGO_RETRY_COOLDOWN_MS) return false;
  return connectMongo();
}

connectMongo();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SAFE_TEXT_PARAM_REGEX = /^[\p{L}\p{N}\s,.'()-]{1,100}$/u;
const COUNTRY_CODE_REGEX = /^[a-z]{2}$/i;
const WEATHER_SUPPORTED_LANGS = new Set([
  "hi",
  "ta",
  "te",
  "kn",
  "mr",
  "bn",
  "pa",
  "gu",
  "ml",
  "ur",
]);

function normalizePhoneDigits(phone) {
  return phone.replace(/[\u0966-\u096F\u0660-\u0669\u06F0-\u06F9\u09E6-\u09EF]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 0x0966 && code <= 0x096f) return String(code - 0x0966);
    if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660);
    if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0);
    if (code >= 0x09e6 && code <= 0x09ef) return String(code - 0x09e6);
    return ch;
  });
}

async function fetchUpstreamJson(url, notFoundMessage) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    const err = new Error(
      response.status === 400 && notFoundMessage
        ? notFoundMessage
        : "Upstream service request failed."
    );
    err.statusCode = response.status === 400 && notFoundMessage ? 404 : 502;
    throw err;
  }
  return response.json();
}

function validateContactInput({ name, email, message, phone }) {
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const cleanMessage = typeof message === "string" ? message.trim() : "";
  const cleanPhone =
    typeof phone === "string" ? normalizePhoneDigits(phone.trim()) : "";

  if (!cleanName || cleanName.length < 2 || cleanName.length > 100) {
    return { error: "Name must be between 2 and 100 characters." };
  }
  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 254) {
    return { error: "Please provide a valid email address." };
  }
  if (!cleanMessage || cleanMessage.length < 5 || cleanMessage.length > 2000) {
    return { error: "Message must be between 5 and 2000 characters." };
  }
  if (cleanPhone && !/^[+\d\s()-]{7,20}$/.test(cleanPhone)) {
    return { error: "Please provide a valid phone number." };
  }

  return {
    data: {
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
      phone: cleanPhone,
    },
  };
}

function getConfiguredKey(name) {
  const value = (process.env[name] || "").trim();
  if (!value || value.startsWith("your_")) {
    return "";
  }
  return value;
}

function constantTimeMatch(a, b) {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function requireAdmin(req, res, next) {
  const adminKey = getConfiguredKey("ADMIN_API_KEY");
  if (!adminKey) {
    return res.status(503).json({ error: "Admin access is not configured." });
  }

  const authHeader = req.headers.authorization || "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const providedKey = req.headers["x-admin-key"] || bearerToken;

  if (!providedKey) {
    return res.status(401).json({ error: "Admin authentication required." });
  }
  if (!constantTimeMatch(providedKey, adminKey)) {
    return res.status(403).json({ error: "Invalid admin credentials." });
  }
  return next();
}

async function requireDatabase(req, res, next) {
  const connected = await ensureDatabaseConnected();
  if (!connected) {
    return res.status(503).json({ error: "Database service is currently unavailable." });
  }
  return next();
}

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Proxy: WeatherAPI
app.get("/api/weather", async (req, res) => {
  try {
    const apiKey = getConfiguredKey("WEATHER_API_KEY");
    if (!apiKey) {
      return res.status(503).json({ error: "Weather service is not configured on the server." });
    }

    const rawLocation = req.query.location === undefined ? "Bengaluru" : req.query.location;
    if (typeof rawLocation !== "string") {
      return res.status(400).json({ error: "Invalid location parameter." });
    }
    const location = rawLocation.trim();
    if (!location || !SAFE_TEXT_PARAM_REGEX.test(location)) {
      return res.status(400).json({ error: "Location must be 1-100 valid characters." });
    }

    let days = 7;
    if (req.query.days !== undefined) {
      const parsedDays = Number(req.query.days);
      if (!Number.isInteger(parsedDays) || parsedDays < 1 || parsedDays > 7) {
        return res.status(400).json({ error: "Days must be an integer between 1 and 7." });
      }
      days = parsedDays;
    }

    const params = new URLSearchParams({
      key: apiKey,
      q: location,
      days: String(days),
      aqi: "no",
      alerts: "yes",
    });
    if (typeof req.query.lang === "string") {
      const requestedLang = req.query.lang.trim().toLowerCase();
      if (WEATHER_SUPPORTED_LANGS.has(requestedLang)) {
        params.set("lang", requestedLang);
      }
    }
    const data = await fetchUpstreamJson(
      `https://api.weatherapi.com/v1/forecast.json?${params.toString()}`,
      "Location not found. Try again!"
    );
    res.status(200).json(data);
  } catch (err) {
    console.error("Weather proxy error:", err.message);
    res.status(err.statusCode || 502).json({ error: err.statusCode === 404 ? err.message : "Unable to fetch weather details." });
  }
});

// Proxy: Mandi prices (data.gov.in)
app.get("/api/prices", async (req, res) => {
  try {
    const apiKey = getConfiguredKey("MANDI_API_KEY");
    if (!apiKey) {
      return res.status(503).json({
        error: "Mandi prices service is not configured on the server.",
        configured: false,
      });
    }

    let limit = 32;
    if (req.query.limit !== undefined) {
      const parsedLimit = Number(req.query.limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
        return res.status(400).json({ error: "Limit must be an integer between 1 and 100." });
      }
      limit = parsedLimit;
    }

    let offset = 0;
    if (req.query.offset !== undefined) {
      const parsedOffset = Number(req.query.offset);
      if (!Number.isInteger(parsedOffset) || parsedOffset < 0) {
        return res.status(400).json({ error: "Offset must be a non-negative integer." });
      }
      offset = parsedOffset;
    }

    const params = new URLSearchParams({
      "api-key": apiKey,
      format: "json",
      limit: String(limit),
      offset: String(offset),
    });

    if (req.query.state !== undefined) {
      const state = typeof req.query.state === "string" ? req.query.state.trim() : "";
      if (!state || !SAFE_TEXT_PARAM_REGEX.test(state)) {
        return res.status(400).json({ error: "Invalid state filter." });
      }
      params.set("filters[state]", state);
    }

    if (req.query.commodity !== undefined) {
      const commodity = typeof req.query.commodity === "string" ? req.query.commodity.trim() : "";
      if (!commodity || !SAFE_TEXT_PARAM_REGEX.test(commodity)) {
        return res.status(400).json({ error: "Invalid commodity filter." });
      }
      params.set("filters[commodity]", commodity);
    }

    const data = await fetchUpstreamJson(
      `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?${params.toString()}`
    );
    res.status(200).json({ records: Array.isArray(data.records) ? data.records : [] });
  } catch (err) {
    console.error("Mandi prices proxy error:", err.message);
    res.status(err.statusCode || 502).json({ error: "Unable to fetch mandi prices." });
  }
});

// Proxy: Agriculture News (newsdata.io)
app.get("/api/news", async (req, res) => {
  try {
    const apiKey = getConfiguredKey("NEWS_API_KEY");
    if (!apiKey) {
      return res.status(503).json({ error: "News service is not configured on the server." });
    }

    const rawQuery = req.query.q === undefined ? "agriculture" : req.query.q;
    if (typeof rawQuery !== "string") {
      return res.status(400).json({ error: "Invalid query parameter." });
    }
    const q = rawQuery.trim();
    if (!q || !SAFE_TEXT_PARAM_REGEX.test(q)) {
      return res.status(400).json({ error: "Query must be 1-100 valid characters." });
    }

    const rawCountry = req.query.country === undefined ? "in" : req.query.country;
    if (typeof rawCountry !== "string" || !COUNTRY_CODE_REGEX.test(rawCountry.trim())) {
      return res.status(400).json({ error: "Country must be a 2-letter code." });
    }

    const params = new URLSearchParams({
      apikey: apiKey,
      country: rawCountry.trim().toLowerCase(),
      q,
    });
    const data = await fetchUpstreamJson(
      `https://newsdata.io/api/1/news?${params.toString()}`
    );
    res.status(200).json({ results: Array.isArray(data.results) ? data.results : [] });
  } catch (err) {
    console.error("News proxy error:", err.message);
    res.status(err.statusCode || 502).json({ error: "Unable to fetch agriculture news." });
  }
});

// API endpoint to submit feedback
app.post("/api/feedback", formLimiter, async (req, res) => {
  try {
    const { data, error } = validateContactInput(req.body || {});
    if (error) {
      return res.status(400).json({ error });
    }
    if (!(await ensureDatabaseConnected())) {
      return res.status(503).json({ error: "Database service is currently unavailable." });
    }

    const feedback = new Feedback({
      name: data.name,
      email: data.email,
      message: data.message,
    });
    await feedback.save();
    res.status(201).json({ message: "Feedback submitted successfully" });
  } catch (err) {
    console.error("Feedback error:", err && err.message ? err.message : "unknown");
    res.status(500).json({ error: "Server error" });
  }
});

// Protected endpoint to list feedback
app.get("/api/feedback", requireAdmin, requireDatabase, async (req, res) => {
  try {
    const feedbackList = await Feedback.find().sort({ submittedAt: -1 });
    res.status(200).json(feedbackList);
  } catch (err) {
    console.error("Fetch feedback error:", err && err.message ? err.message : "unknown");
    res.status(500).json({ error: "Server error" });
  }
});

// API endpoint to submit support requests
app.post("/api/support", formLimiter, async (req, res) => {
  try {
    const { data, error } = validateContactInput(req.body || {});
    if (error) {
      return res.status(400).json({ error });
    }
    if (!(await ensureDatabaseConnected())) {
      return res.status(503).json({ error: "Database service is currently unavailable." });
    }

    const supportRequest = new Support(data);
    await supportRequest.save();
    res.status(201).json({ message: "Support request submitted successfully" });
  } catch (err) {
    console.error("Support error:", err && err.message ? err.message : "unknown");
    res.status(500).json({ error: "Server error" });
  }
});

// Protected endpoint to list support requests
app.get("/api/support", requireAdmin, requireDatabase, async (req, res) => {
  try {
    const supportList = await Support.find().sort({ submittedAt: -1 });
    res.status(200).json(supportList);
  } catch (err) {
    console.error("Fetch support error:", err && err.message ? err.message : "unknown");
    res.status(500).json({ error: "Server error" });
  }
});

// AI chat endpoint (Gemini key stays on server)
app.post("/api/chat", chatLimiter, upload.single("image"), async (req, res) => {
  try {
    if (req.body.message !== undefined && typeof req.body.message !== "string") {
      return res.status(400).json({ error: "Invalid message format." });
    }
    const message = (req.body.message || "").trim();
    if (message.length > MAX_CHAT_MESSAGE_CHARS) {
      return res.status(400).json({
        error: `Message must be ${MAX_CHAT_MESSAGE_CHARS} characters or fewer.`,
      });
    }

    const language =
      typeof req.body.language === "string"
        ? req.body.language.replace(/[\r\n]+/g, " ").trim().slice(0, 80)
        : "";
    if (!message && !req.file) {
      return res.status(400).json({ error: "Please provide a message or an image." });
    }

    let historyTurns = [];
    if (req.body.history !== undefined && req.body.history !== "") {
      if (typeof req.body.history !== "string" || req.body.history.length > 50000) {
        return res.status(400).json({ error: "Chat history exceeds maximum size." });
      }
      let parsed;
      try {
        parsed = JSON.parse(req.body.history);
      } catch {
        return res.status(400).json({ error: "Invalid chat history format." });
      }
      if (!Array.isArray(parsed)) {
        return res.status(400).json({ error: "Chat history must be an array." });
      }

      const validTurns = parsed
        .filter(
          (turn) =>
            turn &&
            (turn.role === "user" || turn.role === "model") &&
            typeof turn.text === "string" &&
            turn.text.trim()
        )
        .slice(-MAX_HISTORY_TURNS);

      let totalChars = 0;
      const bounded = [];
      for (let i = validTurns.length - 1; i >= 0; i--) {
        const text = validTurns[i].text.trim().slice(0, MAX_HISTORY_TURN_CHARS);
        if (totalChars + text.length > MAX_HISTORY_TOTAL_CHARS) break;
        totalChars += text.length;
        bounded.unshift({
          role: validTurns[i].role,
          parts: [{ text }],
        });
      }
      historyTurns = bounded;
    }

    const apiKey = getConfiguredKey("GEMINI_API_KEY");
    if (!apiKey) {
      return res.status(503).json({ error: "Gemini service is not configured on the server." });
    }

    const ai = new GoogleGenAI({ apiKey });
    const parts = [
      {
        text:
          message ||
          "Please analyze this crop image and describe any visible issues.",
      },
    ];

    if (req.file) {
      if (!req.file.size) {
        return res.status(400).json({ error: "Uploaded image file is empty." });
      }
      if (!isValidImageSignature(req.file.buffer, req.file.mimetype)) {
        return res.status(400).json({
          error: "Uploaded file is not a valid JPEG, PNG, or WebP image.",
        });
      }
      parts.push({
        inlineData: {
          data: req.file.buffer.toString("base64"),
          mimeType: req.file.mimetype,
        },
      });
    }

    const languageDirective =
      !language || language.toLowerCase() === "auto"
        ? "Language Rule: Automatically detect the language of the farmer's latest message (including Romanized Indian languages like Hinglish, Tanglish, or any regional/global language). Write your entire response cleanly in that same detected language."
        : `Language Rule: You MUST write your ENTIRE response (including every heading, bullet label, measurement/unit where natural, and the closing tip/note) strictly in ${language}, regardless of what language the farmer used or what language earlier conversation turns used. Use simple, natural ${language} suitable for farmers.`;

    const systemInstruction = `${SYSTEM_INSTRUCTION}\n\n${languageDirective}`;
    const contents = [...historyTurns, { role: "user", parts }];

    if (req.query.stream === "1") {
      let headersSent = false;
      let clientClosed = false;
      res.on("close", () => {
        if (!res.writableEnded) {
          clientClosed = true;
        }
      });

      await streamChatReply(
        ai,
        contents,
        systemInstruction,
        () => {
          headersSent = true;
          if (!clientClosed && !res.writableEnded) {
            res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
            res.setHeader("Cache-Control", "no-cache, no-transform");
            res.setHeader("X-Accel-Buffering", "no");
            res.status(200);
            res.flushHeaders?.();
          }
        },
        (textChunk) => {
          if (!clientClosed && !res.writableEnded) {
            res.write(`${JSON.stringify({ type: "delta", text: textChunk })}\n`);
          }
        },
        () => clientClosed || res.writableEnded || res.destroyed
      );
      if (clientClosed) {
        return;
      }
      if (headersSent && !res.writableEnded) {
        res.write(`${JSON.stringify({ type: "done" })}\n`);
        return res.end();
      }
    }

    const reply = await generateChatReply(ai, contents, systemInstruction);

    res.status(200).json({ reply });
  } catch (err) {
    const upstreamStatus = err && err.status;
    console.error(
      "Gemini error:",
      upstreamStatus ? `status=${upstreamStatus}` : "",
      err && err.message ? err.message : "unknown"
    );

    if (err && err.streamCommitted && !res.writableEnded) {
      res.write(
        `${JSON.stringify({
          type: "error",
          error: "Response stream was interrupted. Please tap Retry.",
        })}\n`
      );
      return res.end();
    }

    if (upstreamStatus === 429) {
      return res.status(429).json({
        error: "KrishiAI is busy right now due to high demand. Please wait a few seconds and try again.",
        retryable: true,
      });
    }
    if (upstreamStatus === 408 || upstreamStatus === 502 || upstreamStatus === 503 || upstreamStatus === 504) {
      return res.status(503).json({
        error: "AI service is temporarily unavailable. Please tap Retry in a moment.",
        retryable: true,
      });
    }
    res.status(500).json({
      error: "Error processing your query. Please try again.",
      retryable: true,
    });
  }
});

// Server-side multilingual TTS fallback when browser lacks a native voice
app.post("/api/tts", ttsLimiter, async (req, res) => {
  try {
    const rawText = req.body?.text;
    if (typeof rawText !== "string" || !rawText.trim()) {
      return res.status(400).json({ error: "Please provide text to read aloud." });
    }
    const cleanText = rawText.trim();
    if (cleanText.length > MAX_TTS_CHARS) {
      return res.status(400).json({
        error: `Text must be ${MAX_TTS_CHARS} characters or fewer for voice synthesis.`,
      });
    }

    const apiKey = getConfiguredKey("GEMINI_API_KEY");
    if (!apiKey) {
      return res.status(503).json({ error: "Voice synthesis is not configured on the server." });
    }

    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model: process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: cleanText }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Kore" },
          },
        },
      },
    });

    const inlinePart = result.candidates?.[0]?.content?.parts?.find(
      (part) => part.inlineData && part.inlineData.data
    )?.inlineData;

    if (!inlinePart) {
      return res.status(502).json({ error: "Could not synthesize voice audio." });
    }

    const rawAudio = Buffer.from(inlinePart.data, "base64");
    const mimeType = String(inlinePart.mimeType || "audio/L16;codec=pcm;rate=24000");

    let outBuffer = rawAudio;
    let outMime = mimeType;
    if (mimeType.toLowerCase().includes("l16") || mimeType.toLowerCase().includes("pcm")) {
      const rateMatch = mimeType.match(/rate=(\d+)/i);
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
      outBuffer = pcmToWavBuffer(rawAudio, Number.isFinite(sampleRate) ? sampleRate : 24000);
      outMime = "audio/wav";
    }

    res.setHeader("Content-Type", outMime);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(outBuffer);
  } catch (err) {
    console.error("TTS error:", err && err.message ? err.message : "unknown");
    return res.status(500).json({ error: "Unable to generate speech audio right now." });
  }
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found." });
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        error: "Image file is too large. Maximum allowed size is 5 MB.",
      });
    }
    return res.status(400).json({ error: "Invalid file upload." });
  }

  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }

  if (err && err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }

  if (err && err.statusCode >= 400 && err.statusCode < 500) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  console.error("Unhandled server error:", err && err.message ? err.message : "unknown");
  return res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
