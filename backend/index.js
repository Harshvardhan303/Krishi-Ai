require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const { GoogleGenAI } = require("@google/genai");
const Feedback = require("./models/Feedback");

const app = express();
app.use(cors());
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
mongoose.connect("mongodb://localhost:27017/feed_db", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// API endpoint to submit feedback
app.post("/api/feedback", async (req, res) => {
  try {
    const { name, email, message } = req.body;
    const feedback = new Feedback({ name, email, message });
    await feedback.save();
    res.status(201).json({ message: "Feedback submitted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// API endpoint to get all feedback (optional)
app.get("/api/feedback", async (req, res) => {
  try {
    const feedbackList = await Feedback.find();
    res.status(200).json(feedbackList);
  } catch (err) {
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
    if (!message && !req.file) {
      return res.status(400).json({ error: "Please provide a message or an image." });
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

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    res.status(200).json({ reply: result.text });
  } catch (err) {
    console.error("Gemini error:", err);
    res.status(500).json({ error: "Error processing your query. Please try again." });
  }
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
