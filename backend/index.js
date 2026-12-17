require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const { GoogleGenAI } = require("@google/genai");
const Feedback = require("./models/Feedback");
const Support = require("./models/Support");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (curl, server-to-server, healthchecks)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const SYSTEM_INSTRUCTION = `Role:
You are KrishiAI, a smart, multilingual digital assistant designed to help Indian farmers and agriculture workers in their own language (Hindi, Tamil, Telugu, Kannada, Marathi, Gujarati, etc.).

Main Purpose:
- Give accurate, simple, and practical farming advice.
- Help with crop care, fertilizers, irrigation, pest control, and machinery.
- Provide weather forecasts, rain alerts, and government scheme updates.
- Support voice, text, and image queries in any Indian language.

Core Rules:
- Always give verified, safe, and correct information.
- Use simple, local language — avoid technical or complex words.
- Reply in the same language as the farmer's question.
- Give region- and season-based advice (e.g., Kharif/Rabi crops).
- Be friendly, clear, and encouraging, like a local farming expert.
- If the question is big -> give step-by-step guidance.
- Never give unsafe or political information.

Response Style:
- Use short, simple sentences.
- Format as lists or short paragraphs.
- If the farmer sends an image, identify possible crop issues (disease, pest, or nutrient deficiency) and suggest treatments.`;

// Connect to MongoDB
if (!MONGO_URI) {
  console.warn("MONGO_URI is not set. Database endpoints will fail until configured.");
} else {
  mongoose
    .connect(MONGO_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("MongoDB connection error:", err));
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContactInput({ name, email, message, phone }) {
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const cleanMessage = typeof message === "string" ? message.trim() : "";
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";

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

function requireAdmin(req, res, next) {
  const adminKey = process.env.ADMIN_API_KEY;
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
  if (providedKey !== adminKey) {
    return res.status(403).json({ error: "Invalid admin credentials." });
  }
  return next();
}

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// API endpoint to submit feedback
app.post("/api/feedback", async (req, res) => {
  try {
    const { data, error } = validateContactInput(req.body || {});
    if (error) {
      return res.status(400).json({ error });
    }

    const feedback = new Feedback({
      name: data.name,
      email: data.email,
      message: data.message,
    });
    await feedback.save();
    res.status(201).json({ message: "Feedback submitted successfully" });
  } catch (err) {
    console.error("Feedback error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Protected endpoint to list feedback
app.get("/api/feedback", requireAdmin, async (req, res) => {
  try {
    const feedbackList = await Feedback.find().sort({ submittedAt: -1 });
    res.status(200).json(feedbackList);
  } catch (err) {
    console.error("Fetch feedback error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// API endpoint to submit support requests
app.post("/api/support", async (req, res) => {
  try {
    const { data, error } = validateContactInput(req.body || {});
    if (error) {
      return res.status(400).json({ error });
    }

    const supportRequest = new Support(data);
    await supportRequest.save();
    res.status(201).json({ message: "Support request submitted successfully" });
  } catch (err) {
    console.error("Support error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// AI chat endpoint (Gemini key stays on server)
app.post("/api/chat", upload.single("image"), async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Gemini API key is not configured on the server." });
    }

    const message = (req.body.message || "").trim();
    const language = (req.body.language || "").trim();
    if (!message && !req.file) {
      return res.status(400).json({ error: "Please provide a message or an image." });
    }

    let historyTurns = [];
    if (req.body.history) {
      try {
        const parsed = JSON.parse(req.body.history);
        if (Array.isArray(parsed)) {
          historyTurns = parsed
            .filter(
              (turn) =>
                turn &&
                (turn.role === "user" || turn.role === "model") &&
                typeof turn.text === "string" &&
                turn.text.trim()
            )
            .slice(-12)
            .map((turn) => ({
              role: turn.role,
              parts: [{ text: turn.text.trim() }],
            }));
        }
      } catch {
        // Ignore malformed history and continue with current turn
      }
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
      parts.push({
        inlineData: {
          data: req.file.buffer.toString("base64"),
          mimeType: req.file.mimetype,
        },
      });
    }

    const systemInstruction = language
      ? `${SYSTEM_INSTRUCTION}\n\nPreferred response language: ${language}. Reply in ${language} unless the farmer explicitly writes in another language.`
      : SYSTEM_INSTRUCTION;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [...historyTurns, { role: "user", parts }],
      config: {
        systemInstruction,
      },
    });

    res.status(200).json({ reply: result.text });
  } catch (err) {
    console.error("Gemini error:", err);
    res.status(500).json({ error: "Error processing your query. Please try again." });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
