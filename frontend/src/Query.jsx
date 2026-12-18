import React, { useState, useRef, useEffect, useCallback } from "react";
import { IoCloudUpload, IoSend, IoVolumeHigh, IoStopCircle, IoClose } from "react-icons/io5";
import { FaMicrophone } from "react-icons/fa";
import { useLanguage } from "./context/LanguageContext";
import FormattedMessage, { stripMarkdown } from "./components/FormattedMessage";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_MESSAGE_CHARS = 2000;
const MAX_SERVER_TTS_CHARS = 850;
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

const SCRIPT_LANGUAGE_DETECTORS = [
  { regex: /[\u0B80-\u0BFF]/g, speechLang: "ta-IN" }, // Tamil
  { regex: /[\u0C00-\u0C7F]/g, speechLang: "te-IN" }, // Telugu
  { regex: /[\u0C80-\u0CFF]/g, speechLang: "kn-IN" }, // Kannada
  { regex: /[\u0A80-\u0AFF]/g, speechLang: "gu-IN" }, // Gujarati
  { regex: /[\u0980-\u09FF]/g, speechLang: "bn-IN" }, // Bengali
  { regex: /[\u0A00-\u0A7F]/g, speechLang: "pa-IN" }, // Punjabi
  { regex: /[\u0D00-\u0D7F]/g, speechLang: "ml-IN" }, // Malayalam
  { regex: /[\u0B00-\u0B7F]/g, speechLang: "or-IN" }, // Odia
  { regex: /[\u0600-\u06FF]/g, speechLang: "ur-IN" }, // Urdu
];

const CUSTOM_SPEECH_MAP = {
  hindi: "hi-IN",
  hinglish: "hi-IN",
  bhojpuri: "hi-IN",
  haryanvi: "hi-IN",
  marwadi: "hi-IN",
  nepali: "ne-NP",
  marathi: "mr-IN",
  tamil: "ta-IN",
  telugu: "te-IN",
  kannada: "kn-IN",
  gujarati: "gu-IN",
  bengali: "bn-IN",
  bangla: "bn-IN",
  punjabi: "pa-IN",
  malayalam: "ml-IN",
  odia: "or-IN",
  oriya: "or-IN",
  urdu: "ur-IN",
  english: "en-IN",
  assamese: "as-IN",
  spanish: "es-ES",
  french: "fr-FR",
};

const LANG_NAME_HINTS = {
  hi: ["hindi", "हिन्दी", "हिंदी", "kalpana", "hemant", "madhur", "swara", "lekha"],
  ta: ["tamil", "தமிழ்", "valluvar", "pallavi"],
  te: ["telugu", "తెలుగు", "chitra", "mohan", "shruti"],
  kn: ["kannada", "ಕನ್ನಡ", "gagan", "sapna"],
  mr: ["marathi", "मराठी", "aarohi", "manohar"],
  gu: ["gujarati", "ગુજરાતી", "dhwani", "niranjan"],
  bn: ["bengali", "bangla", "বাংলা", "tanishaa", "bashkar"],
  pa: ["punjabi", "ਪੰਜਾਬੀ"],
  ml: ["malayalam", "മലയാളം", "midhun", "sobhana"],
  or: ["odia", "oriya", "ଓଡ଼ିଆ"],
  ur: ["urdu", "اردو", "asad", "uzma", "gul", "salman"],
  en: ["english", "heera", "ravi", "neerja", "prabhat", "samantha", "david", "zira"],
};

function detectSpeechLangFromText(text, fallbackSpeechCode) {
  if (!text) return fallbackSpeechCode || "en-IN";

  const devanagariMatches = text.match(/[\u0900-\u097F]/g);
  if (devanagariMatches && devanagariMatches.length >= 2) {
    if (fallbackSpeechCode === "mr-IN" || fallbackSpeechCode === "ne-NP") {
      return fallbackSpeechCode;
    }
    return "hi-IN";
  }

  for (const detector of SCRIPT_LANGUAGE_DETECTORS) {
    const matches = text.match(detector.regex);
    if (matches && matches.length >= 2) {
      return detector.speechLang;
    }
  }

  return fallbackSpeechCode || "en-IN";
}

function pickBestVoice(voices, targetLang) {
  if (!Array.isArray(voices) || voices.length === 0 || !targetLang) return null;

  const normalizedTarget = targetLang.replace("_", "-").toLowerCase();
  const prefix = normalizedTarget.split("-")[0];
  const hints = LANG_NAME_HINTS[prefix] || [];

  const candidates = voices.filter((voice) => {
    const vLang = String(voice.lang || "").replace("_", "-").toLowerCase();
    const vName = String(voice.name || "").toLowerCase();
    if (vLang === normalizedTarget || vLang.startsWith(`${prefix}-`) || vLang === prefix) {
      return true;
    }
    return hints.some((hint) => vName.includes(hint));
  });

  if (candidates.length === 0) return null;

  const scoreVoice = (voice) => {
    const vLang = String(voice.lang || "").replace("_", "-").toLowerCase();
    const vName = String(voice.name || "").toLowerCase();
    let score = 0;
    if (vLang === normalizedTarget) score += 40;
    else if (vLang.startsWith(`${prefix}-`) || vLang === prefix) score += 20;
    if (vName.includes("google") || vName.includes("natural") || vName.includes("online")) {
      score += 15;
    }
    if (vName.includes("siri") || vName.includes("enhanced") || vName.includes("lekha")) {
      score += 10;
    }
    if (!voice.localService) score += 3;
    return score;
  };

  candidates.sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return candidates[0];
}

function splitIntoSpeechChunks(text, maxLen = 180) {
  if (!text) return [];
  const sentences = text
    .split(/(?<=[।.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  let current = "";

  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      if (current && current.length + sentence.length + 1 > maxLen) {
        chunks.push(current.trim());
        current = sentence;
      } else {
        current = current ? `${current} ${sentence}` : sentence;
      }
      continue;
    }

    if (current) {
      chunks.push(current.trim());
      current = "";
    }
    const words = sentence.split(/\s+/);
    for (const word of words) {
      if (current && current.length + word.length + 1 > maxLen) {
        chunks.push(current.trim());
        current = word;
      } else {
        current = current ? `${current} ${word}` : word;
      }
    }
  }
  if (current) chunks.push(current.trim());
  return chunks.length > 0 ? chunks : [text.slice(0, maxLen)];
}

function truncateAtBoundary(text, maxChars) {
  if (!text || text.length <= maxChars) return text;
  const slice = text.slice(0, maxChars);
  const lastBreak = Math.max(slice.lastIndexOf("।"), slice.lastIndexOf("."), slice.lastIndexOf(" "));
  return (lastBreak > maxChars * 0.5 ? slice.slice(0, lastBreak + 1) : slice).trim();
}

function Query() {
  const { currentLanguage, languages, t } = useLanguage();

  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [uploadNotice, setUploadNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasStreamStarted, setHasStreamStarted] = useState(false);
  const [slowWake, setSlowWake] = useState(false);
  const [showWakeNote, setShowWakeNote] = useState(false);
  const [recording, setRecording] = useState(false);

  const [voiceLang, setVoiceLang] = useState(currentLanguage.speechLang);
  const [replyLangMode, setReplyLangMode] = useState(currentLanguage.code);
  const [customReplyLang, setCustomReplyLang] = useState("");
  const [replyOverride, setReplyOverride] = useState(false);
  const [voiceOverride, setVoiceOverride] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState(null);
  const [audioLoadingIndex, setAudioLoadingIndex] = useState(null);

  const recognitionRef = useRef(null);
  const objectUrlsRef = useRef([]);
  const ttsCacheRef = useRef(new Map());
  const ttsAbortRef = useRef(null);
  const audioRef = useRef(null);
  const voicesRef = useRef([]);
  const speechSessionRef = useRef(0);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setReplyOverride(false);
    setVoiceOverride(false);
    setVoiceLang(currentLanguage.speechLang);
    setReplyLangMode(currentLanguage.code);
  }, [currentLanguage]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const syncVoices = () => {
      try {
        voicesRef.current = window.speechSynthesis.getVoices() || [];
      } catch {
        voicesRef.current = [];
      }
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", syncVoices);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const stopAllAudio = useCallback(() => {
    speechSessionRef.current += 1;
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setSpeakingIndex(null);
    setAudioLoadingIndex(null);
  }, []);

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrlsRef.current = [];
      ttsCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      ttsCacheRef.current.clear();
      stopAllAudio();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup stop errors
        }
      }
    };
  }, [stopAllAudio]);

  const resolvedReplyLanguage = (() => {
    if (replyLangMode === "auto") return "auto";
    if (replyLangMode === "custom") {
      return customReplyLang.trim() || "auto";
    }
    const matched = languages.find((l) => l.code === replyLangMode);
    return matched ? matched.geminiName || matched.label : currentLanguage.geminiName;
  })();

  const resolvedSpeechCode = (() => {
    if (replyLangMode === "custom") {
      const normalizedCustom = customReplyLang.trim().toLowerCase();
      if (CUSTOM_SPEECH_MAP[normalizedCustom]) {
        return CUSTOM_SPEECH_MAP[normalizedCustom];
      }
    }
    const matched = languages.find((l) => l.code === replyLangMode);
    return matched ? matched.speechLang : voiceLang;
  })();

  const handleReplyLangChange = (nextMode) => {
    setReplyOverride(true);
    setReplyLangMode(nextMode);
    if (!voiceOverride) {
      const matched = languages.find((l) => l.code === nextMode);
      if (matched) {
        setVoiceLang(matched.speechLang);
      }
    }
  };

  const playServerTtsAudio = async (cleanText, targetSpeechLang, index, sessionId, audioEl) => {
    setAudioLoadingIndex(index);
    setUploadNotice("");

    try {
      let wavUrl = ttsCacheRef.current.get(cleanText);
      if (!wavUrl) {
        const controller = new AbortController();
        ttsAbortRef.current = controller;
        const timeoutId = setTimeout(() => controller.abort(), 60000);

        try {
          const payloadText = truncateAtBoundary(cleanText, MAX_SERVER_TTS_CHARS);
          const response = await fetch(`${API_BASE_URL}/api/tts`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: payloadText,
              language: targetSpeechLang,
            }),
            signal: controller.signal,
          });
          if (!response.ok) {
            throw new Error("Server audio unavailable");
          }
          const blob = await response.blob();
          wavUrl = URL.createObjectURL(blob);
          ttsCacheRef.current.set(cleanText, wavUrl);
        } finally {
          clearTimeout(timeoutId);
          ttsAbortRef.current = null;
        }
      }

      if (speechSessionRef.current !== sessionId) return;

      audioEl.muted = false;
      audioEl.src = wavUrl;
      audioEl.onended = () => {
        if (speechSessionRef.current === sessionId) {
          setSpeakingIndex(null);
        }
      };
      audioEl.onerror = () => {
        if (speechSessionRef.current === sessionId) {
          setSpeakingIndex(null);
          setUploadNotice(t("query", "noVoiceInstalled"));
        }
      };

      setAudioLoadingIndex(null);
      setSpeakingIndex(index);
      await audioEl.play();
    } catch (err) {
      if (err?.name === "AbortError" || speechSessionRef.current !== sessionId) return;
      setAudioLoadingIndex(null);
      setSpeakingIndex(null);
      setUploadNotice(t("query", "noVoiceInstalled"));
    }
  };

  const handleSpeak = (text, index) => {
    const isStoppingCurrent = speakingIndex === index || audioLoadingIndex === index;
    stopAllAudio();
    if (isStoppingCurrent) {
      return;
    }

    const cleanText = stripMarkdown(text);
    if (!cleanText) return;

    const sessionId = speechSessionRef.current;
    const targetSpeechLang = detectSpeechLangFromText(cleanText, resolvedSpeechCode);

    // Pre-unlock an Audio instance synchronously inside the user gesture for iOS Safari fallback
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.playsInline = true;
    }
    const audioEl = audioRef.current;

    const hasSpeechApi =
      typeof window !== "undefined" && "speechSynthesis" in window;
    const availableVoices = hasSpeechApi
      ? window.speechSynthesis.getVoices() || voicesRef.current
      : [];
    if (availableVoices.length > 0) {
      voicesRef.current = availableVoices;
    }

    const matchedVoice = pickBestVoice(availableVoices, targetSpeechLang);

    // Use native browser SpeechSynthesis ONLY when a matching voice actually exists;
    // otherwise fall back to server /api/tts WAV audio so English voices never skip
    // non-Latin text and read bare digits.
    if (hasSpeechApi && matchedVoice) {
      const chunks = splitIntoSpeechChunks(cleanText);
      setSpeakingIndex(index);

      const speakChunk = (chunkIdx) => {
        if (speechSessionRef.current !== sessionId || chunkIdx >= chunks.length) {
          if (speechSessionRef.current === sessionId) {
            setSpeakingIndex(null);
          }
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[chunkIdx]);
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang || targetSpeechLang;
        utterance.rate = 0.98;
        utterance.onend = () => speakChunk(chunkIdx + 1);
        utterance.onerror = () => {
          if (speechSessionRef.current === sessionId) {
            setSpeakingIndex(null);
          }
        };

        try {
          window.speechSynthesis.resume?.();
        } catch {
          // ignore resume errors
        }
        window.speechSynthesis.speak(utterance);
      };

      speakChunk(0);
      return;
    }

    try {
      audioEl.muted = true;
      audioEl.src = SILENT_WAV_DATA_URI;
      const unlockPromise = audioEl.play();
      if (unlockPromise && typeof unlockPromise.then === "function") {
        unlockPromise
          .then(() => {
            if (audioEl.src === SILENT_WAV_DATA_URI) {
              audioEl.pause();
            }
            audioEl.muted = false;
          })
          .catch(() => {
            audioEl.muted = false;
          });
      }
    } catch {
      audioEl.muted = false;
    }

    playServerTtsAudio(cleanText, targetSpeechLang, index, sessionId, audioEl);
  };

  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setUploadNotice(t("query", "noVoiceSupport"));
      return;
    }

    if (recording && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      setRecording(false);
      return;
    }

    setUploadNotice("");
    const recognition = new SpeechRecognition();
    recognition.lang = voiceLang || "en-IN";
    recognition.interimResults = false;
    recognitionRef.current = recognition;

    try {
      recognition.start();
      setRecording(true);
    } catch {
      setRecording(false);
      setUploadNotice(t("query", "voiceCaptureError"));
      return;
    }

    recognition.onresult = (event) => {
      const text = event.results?.[0]?.[0]?.transcript || "";
      setQuery("");
      setRecording(false);
      if (text.trim()) {
        handleSubmit(text, "voice");
      }
    };

    recognition.onerror = () => {
      setRecording(false);
      setUploadNotice(t("query", "voiceCaptureError"));
    };

    recognition.onend = () => {
      setRecording(false);
    };
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setUploadNotice(t("query", "invalidImageType"));
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadNotice(t("query", "imageTooLarge"));
      e.target.value = "";
      return;
    }
    setUploadNotice("");
    const previewUrl = URL.createObjectURL(file);
    objectUrlsRef.current.push(previewUrl);
    setImageFile(file);
    setImagePreviewUrl(previewUrl);
    e.target.value = "";
  };

  const handleSubmit = async (manualQuery, mode = "text", options = {}) => {
    if (loading) return;
    const { isRetry = false, retryErrorIndex = null } = options;
    const currentQuery = (manualQuery ?? query).trim();
    if (!currentQuery && !imageFile) {
      setUploadNotice(t("query", "missingQuestion"));
      return;
    }
    if (currentQuery.length > MAX_MESSAGE_CHARS) {
      setUploadNotice(t("query", "msgTooLong", { max: MAX_MESSAGE_CHARS }));
      return;
    }
    setUploadNotice("");

    const cleanMessages =
      retryErrorIndex !== null
        ? messages.filter((_, idx) => idx !== retryErrorIndex)
        : messages;

    const history = cleanMessages
      .filter((msg) => !msg.isError && msg.mode !== "image" && typeof msg.content === "string")
      .map((msg) => ({
        role: msg.type === "user" ? "user" : "model",
        text: msg.content,
      }));

    if (isRetry) {
      // Remove the failed error bubble (and avoid duplicating the user's message bubble on retry)
      if (retryErrorIndex !== null) {
        setMessages((prev) => prev.filter((_, idx) => idx !== retryErrorIndex));
      }
      // If user retried after a failed turn, exclude that latest user message from history
      // since it is already being sent as the current `message`
      if (history.length > 0 && history[history.length - 1].role === "user" && currentQuery) {
        history.pop();
      }
    } else {
      const outgoingBubbles = [];
      if (imageFile && imagePreviewUrl) {
        outgoingBubbles.push({
          type: "user",
          content: imagePreviewUrl,
          mode: "image",
          fileName: imageFile.name,
        });
      }
      if (currentQuery) {
        outgoingBubbles.push({ type: "user", content: currentQuery, mode });
      }
      if (outgoingBubbles.length > 0) {
        setMessages((prev) => [...prev, ...outgoingBubbles]);
      }
      if (currentQuery) {
        setQuery("");
      }
    }

    const isFirstServerTurn = !messages.some(
      (msg) => msg.type === "bot" && !msg.isError
    );

    setLoading(true);
    setHasStreamStarted(false);
    setSlowWake(false);
    setShowWakeNote(isFirstServerTurn);
    const slowTimer = setTimeout(() => setSlowWake(true), 5000);
    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 70000);
    const streamId = `stream-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    let streamBubbleAdded = false;

    try {
      const formData = new FormData();
      if (currentQuery) {
        formData.append("message", currentQuery);
      }
      if (imageFile) {
        formData.append("image", imageFile);
      }
      if (history.length > 0) {
        formData.append("history", JSON.stringify(history));
      }
      formData.append("language", resolvedReplyLanguage);

      const response = await fetch(`${API_BASE_URL}/api/chat?stream=1`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      const contentType = response.headers.get("content-type") || "";
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || t("query", "chatError"));
      }

      if (contentType.includes("application/x-ndjson") && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let fullReply = "";
        let streamErrorMsg = "";

        const upsertStreamBubble = (content, isStreaming) => {
          streamBubbleAdded = true;
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === streamId);
            if (exists) {
              return prev.map((m) =>
                m.id === streamId ? { ...m, content, isStreaming } : m
              );
            }
            return [
              ...prev,
              { id: streamId, type: "bot", content, isStreaming },
            ];
          });
        };

        const processLine = (line) => {
          const trimmed = line.trim();
          if (!trimmed) return;
          let evt;
          try {
            evt = JSON.parse(trimmed);
          } catch {
            return;
          }
          if (evt.type === "delta" && typeof evt.text === "string") {
            if (!fullReply) {
              clearTimeout(slowTimer);
              setSlowWake(false);
              setHasStreamStarted(true);
            }
            fullReply += evt.text;
            upsertStreamBubble(fullReply, true);
          } else if (evt.type === "error") {
            streamErrorMsg = evt.error || t("query", "chatError");
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (value) {
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";
            for (const line of lines) {
              processLine(line);
            }
          }
          if (done) break;
        }
        if (buffer.trim()) {
          processLine(buffer);
        }

        if (streamErrorMsg) {
          throw new Error(streamErrorMsg);
        }
        const finalReply = fullReply.trim();
        if (!finalReply) {
          throw new Error(t("query", "chatError"));
        }
        upsertStreamBubble(finalReply, false);
      } else {
        const data = await response.json().catch(() => ({}));
        setMessages((prev) => [...prev, { type: "bot", content: data.reply }]);
      }

      setImageFile(null);
      setImagePreviewUrl("");
    } catch (error) {
      const isTimeout = error?.name === "AbortError";
      const errorText = isTimeout
        ? t("query", "chatError")
        : error.message || t("query", "chatError");

      setMessages((prev) => {
        const errCard = {
          type: "bot",
          isError: true,
          retryQuery: currentQuery,
          retryMode: mode,
          content: errorText,
        };
        if (streamBubbleAdded) {
          return prev.map((m) => (m.id === streamId ? errCard : m));
        }
        return [...prev, errCard];
      });
    } finally {
      clearTimeout(slowTimer);
      clearTimeout(abortTimer);
      setSlowWake(false);
      setHasStreamStarted(false);
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];
    ttsCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
    ttsCacheRef.current.clear();
    stopAllAudio();
    setMessages([]);
    setImageFile(null);
    setImagePreviewUrl("");
    setQuery("");
    setUploadNotice("");
  };

  return (
    <main
      id="main-content"
      className="w-full flex-1 flex items-center justify-center bg-[#f0f2f0] px-2 py-2 sm:px-4 sm:py-3"
    >
      <div className="w-full max-w-3xl h-[calc(100dvh-10.5rem)] sm:h-[calc(100dvh-9.5rem)] min-h-[400px] max-h-[800px] bg-[#f9f8f3] shadow-xl rounded-2xl sm:rounded-3xl flex flex-col border border-gray-200 overflow-hidden">
        {/* Chat Header */}
        <div className="flex flex-col gap-2 bg-white border-b border-gray-200 px-3 sm:px-5 py-3 shadow-sm flex-shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg sm:text-xl font-semibold text-green-800">
                {t("query", "title")}
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-medium">
                {t("query", "online")}
              </span>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
              >
                {t("query", "clear")}
              </button>
            )}
          </div>

          {/* Language Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5">
              <label htmlFor="chat-reply-language" className="text-gray-600 font-medium">
                {t("query", "replyIn")}:
              </label>
              <select
                id="chat-reply-language"
                value={replyLangMode}
                onChange={(e) => handleReplyLangChange(e.target.value)}
                className="border border-gray-300 rounded-lg px-2 py-1 text-base sm:text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-600"
              >
                <option value="auto">{t("query", "autoMatch")}</option>
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
                <option value="custom">{t("query", "customOption")}</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label htmlFor="chat-voice-language" className="text-gray-600 font-medium">
                {t("query", "askIn")}:
              </label>
              <select
                id="chat-voice-language"
                value={voiceLang}
                onChange={(e) => {
                  setVoiceOverride(true);
                  setVoiceLang(e.target.value);
                }}
                className="border border-gray-300 rounded-lg px-2 py-1 text-base sm:text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-600"
              >
                {languages.map((lang) => (
                  <option key={lang.speechLang} value={lang.speechLang}>
                    {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>

            {replyLangMode === "custom" && (
              <div className="w-full sm:w-auto flex-1 min-w-[180px]">
                <label htmlFor="chat-custom-language" className="sr-only">
                  {t("query", "customPlaceholder")}
                </label>
                <input
                  id="chat-custom-language"
                  type="text"
                  value={customReplyLang}
                  maxLength={50}
                  onChange={(e) => setCustomReplyLang(e.target.value)}
                  placeholder={t("query", "customPlaceholder")}
                  className="w-full border border-gray-300 rounded-lg px-2.5 py-1 text-base sm:text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-green-600"
                />
              </div>
            )}
          </div>
        </div>

        {/* Messages */}
        <div
          aria-live="polite"
          className="flex-1 overflow-y-auto flex flex-col gap-3 sm:gap-4 px-3 sm:px-6 py-4"
        >
          {messages.length === 0 && (
            <div className="self-start bg-white shadow-sm px-4 py-3 rounded-2xl border border-gray-200 max-w-[85%] text-gray-800">
              {t("query", "greeting")}
            </div>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`px-4 py-3 rounded-2xl shadow-sm ${
                msg.type === "user"
                  ? "self-end max-w-[85%] sm:max-w-md bg-green-100 text-gray-900"
                  : msg.isError
                  ? "self-start max-w-[92%] sm:max-w-[85%] bg-red-50 border border-red-200 text-red-900"
                  : "self-start max-w-[92%] sm:max-w-[85%] bg-white border border-gray-200 text-gray-800"
              }`}
            >
              {msg.mode === "image" ? (
                <img
                  src={msg.content}
                  alt={msg.fileName || "Uploaded crop"}
                  className="max-w-[200px] rounded-lg shadow-sm"
                />
              ) : msg.isError ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-red-800 break-words">
                    {msg.content}
                  </p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        handleSubmit(msg.retryQuery || "", msg.retryMode || "text", {
                          isRetry: true,
                          retryErrorIndex: index,
                        })
                      }
                      className="px-3 py-1 text-xs font-semibold rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    >
                      {t("weather", "retry")}
                    </button>
                  </div>
                </div>
              ) : msg.type === "bot" ? (
                <>
                  <FormattedMessage content={msg.content} />
                  {!msg.isStreaming && (
                    <div className="mt-2.5 pt-2 border-t border-gray-100 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg.content, index)}
                        className="inline-flex items-center gap-1.5 text-xs text-green-800 hover:text-green-950 font-medium px-2.5 py-1 rounded-md hover:bg-green-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
                      >
                        {audioLoadingIndex === index ? (
                          <>
                            <IoStopCircle className="animate-pulse" aria-hidden="true" />
                            <span>{t("query", "preparingAudio")}</span>
                          </>
                        ) : speakingIndex === index ? (
                          <>
                            <IoStopCircle aria-hidden="true" />
                            <span>{t("query", "stopListen")}</span>
                          </>
                        ) : (
                          <>
                            <IoVolumeHigh aria-hidden="true" />
                            <span>{t("query", "listen")}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <p className="leading-relaxed text-[15px] whitespace-pre-line break-words">
                  {msg.mode === "voice" ? `🎤 ${msg.content}` : msg.content}
                </p>
              )}
            </div>
          ))}

          {loading && !hasStreamStarted && (
            <div role="status" className="self-start text-gray-600 text-sm space-y-1">
              <p>{t("query", "thinking")}</p>
              {slowWake && showWakeNote && (
                <p className="text-xs text-green-800">{t("query", "slowWakeHint")}</p>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Staged Image Indicator */}
        {imageFile && (
          <div className="bg-green-50 border-t border-green-200 px-4 py-1.5 text-xs text-green-900 flex items-center justify-between gap-2 flex-shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {imagePreviewUrl && (
                <img
                  src={imagePreviewUrl}
                  alt={imageFile.name}
                  className="w-8 h-8 rounded object-cover border border-green-300 flex-shrink-0"
                />
              )}
              <span className="truncate">
                📷 {t("query", "imageReady")} <strong>{imageFile.name}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setImageFile(null);
                setImagePreviewUrl("");
              }}
              aria-label={t("query", "removeImage")}
              className="p-0.5 rounded hover:bg-green-200 text-green-900 flex-shrink-0"
            >
              <IoClose className="text-base" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Upload / Validation Notice */}
        {uploadNotice && (
          <div
            role="alert"
            className="bg-red-50 border-t border-red-200 px-4 py-1.5 text-xs text-red-700 flex-shrink-0"
          >
            {uploadNotice}
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 bg-white border-t border-gray-200 flex-shrink-0"
        >
          <div className="flex-1 flex items-center bg-gray-100 border border-gray-300 rounded-full px-3 sm:px-4 py-2 min-w-0">
            <label htmlFor="chat-query-input" className="sr-only">
              {t("query", "inputPlaceholder")}
            </label>
            <input
              id="chat-query-input"
              type="text"
              placeholder={t("query", "inputPlaceholder")}
              value={query}
              maxLength={MAX_MESSAGE_CHARS}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 min-w-0 bg-transparent outline-none text-gray-900 placeholder-gray-500 text-base sm:text-[15px]"
            />

            <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
              <label
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-200 cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-green-600"
                title={t("query", "uploadLabel")}
                aria-label={t("query", "uploadLabel")}
              >
                <IoCloudUpload className="text-[20px] text-gray-700" aria-hidden="true" />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </label>

              <button
                type="button"
                onClick={handleVoiceInput}
                title={recording ? t("query", "micStopLabel") : t("query", "micStartLabel")}
                aria-label={recording ? t("query", "micStopLabel") : t("query", "micStartLabel")}
                aria-pressed={recording}
                className={`w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-700 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 ${
                  recording
                    ? "animate-pulse bg-green-100 border border-green-500"
                    : ""
                }`}
              >
                <FaMicrophone className="text-[18px]" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            aria-label={t("query", "sendLabel")}
            className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
          >
            <IoSend className="text-[18px]" aria-hidden="true" />
          </button>
        </form>
      </div>
    </main>
  );
}

export default Query;
