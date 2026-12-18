import React, { useState, useRef, useEffect } from "react";
import { IoCloudUpload, IoSend, IoVolumeHigh, IoStopCircle, IoClose } from "react-icons/io5";
import { FaMicrophone } from "react-icons/fa";
import { useLanguage } from "./context/LanguageContext";
import FormattedMessage, { stripMarkdown } from "./components/FormattedMessage";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_MESSAGE_CHARS = 2000;

function Query() {
  const { currentLanguage, languages, t } = useLanguage();

  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [uploadNotice, setUploadNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);

  const [voiceLang, setVoiceLang] = useState(currentLanguage.speechLang);
  const [replyLangMode, setReplyLangMode] = useState(currentLanguage.code);
  const [customReplyLang, setCustomReplyLang] = useState("");
  const [replyOverride, setReplyOverride] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState(null);

  const recognitionRef = useRef(null);
  const objectUrlsRef = useRef([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setVoiceLang(currentLanguage.speechLang);
    if (!replyOverride) {
      setReplyLangMode(currentLanguage.code);
    }
  }, [currentLanguage, replyOverride]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrlsRef.current = [];
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup stop errors
        }
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const resolvedReplyLanguage = (() => {
    if (replyLangMode === "auto") return "auto";
    if (replyLangMode === "custom") {
      return customReplyLang.trim() || "auto";
    }
    const matched = languages.find((l) => l.code === replyLangMode);
    return matched ? matched.label : currentLanguage.label;
  })();

  const resolvedSpeechCode = (() => {
    const matched = languages.find((l) => l.code === replyLangMode);
    return matched ? matched.speechLang : voiceLang;
  })();

  const handleSpeak = (text, index) => {
    if (!("speechSynthesis" in window)) {
      setUploadNotice("Text-to-speech is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    if (speakingIndex === index) {
      setSpeakingIndex(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(stripMarkdown(text));
    utterance.lang = resolvedSpeechCode || "en-IN";
    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);
    setSpeakingIndex(index);
    window.speechSynthesis.speak(utterance);
  };

  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setUploadNotice("Voice recognition is not supported in this browser.");
      return;
    }

    if (recording && recognitionRef.current) {
      recognitionRef.current.stop();
      setRecording(false);
      return;
    }

    setUploadNotice("");
    const recognition = new SpeechRecognition();
    recognition.lang = voiceLang || "en-IN";
    recognition.interimResults = false;
    recognitionRef.current = recognition;

    recognition.start();
    setRecording(true);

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
      setUploadNotice("Could not capture voice input. Please try again.");
    };

    recognition.onend = () => {
      setRecording(false);
    };
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setUploadNotice("Only JPEG, PNG, and WebP images are allowed.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadNotice("Image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    setUploadNotice("");
    const previewUrl = URL.createObjectURL(file);
    objectUrlsRef.current.push(previewUrl);
    setImageFile(file);
    setMessages((prev) => [
      ...prev,
      { type: "user", content: previewUrl, mode: "image", fileName: file.name },
    ]);
    e.target.value = "";
  };

  const handleSubmit = async (manualQuery, mode = "text") => {
    const currentQuery = (manualQuery ?? query).trim();
    if (!currentQuery && !imageFile) {
      setUploadNotice("Please type a question or upload an image.");
      return;
    }
    if (currentQuery.length > MAX_MESSAGE_CHARS) {
      setUploadNotice(`Message must be ${MAX_MESSAGE_CHARS} characters or fewer.`);
      return;
    }
    setUploadNotice("");

    const history = messages
      .filter((msg) => msg.mode !== "image" && typeof msg.content === "string")
      .map((msg) => ({
        role: msg.type === "user" ? "user" : "model",
        text: msg.content,
      }));

    if (currentQuery) {
      setMessages((prev) => [
        ...prev,
        { type: "user", content: currentQuery, mode },
      ]);
      setQuery("");
    }

    setLoading(true);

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

      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Error processing your query.");
      }

      setMessages((prev) => [...prev, { type: "bot", content: data.reply }]);
      setImageFile(null);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content:
            error.message || "Error processing your query. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingIndex(null);
    setMessages([]);
    setImageFile(null);
    setQuery("");
    setUploadNotice("");
  };

  return (
    <main
      id="main-content"
      className="w-full flex-1 flex items-center justify-center bg-[#f0f2f0] p-2 sm:p-6"
    >
      <div className="w-full max-w-3xl h-[calc(100dvh-6.5rem)] min-h-[480px] max-h-[840px] bg-[#f9f8f3] shadow-xl rounded-2xl sm:rounded-3xl flex flex-col border border-gray-200 overflow-hidden">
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
                onChange={(e) => {
                  setReplyOverride(true);
                  setReplyLangMode(e.target.value);
                }}
                className="border border-gray-300 rounded-lg px-2 py-1 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-600"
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
                onChange={(e) => setVoiceLang(e.target.value)}
                className="border border-gray-300 rounded-lg px-2 py-1 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-600"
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
                  className="w-full border border-gray-300 rounded-lg px-2.5 py-1 text-xs sm:text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-green-600"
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
                  : "self-start max-w-[92%] sm:max-w-[85%] bg-white border border-gray-200 text-gray-800"
              }`}
            >
              {msg.mode === "image" ? (
                <img
                  src={msg.content}
                  alt={msg.fileName || "Uploaded crop"}
                  className="max-w-[200px] rounded-lg shadow-sm"
                />
              ) : msg.type === "bot" ? (
                <>
                  <FormattedMessage content={msg.content} />
                  <div className="mt-2.5 pt-2 border-t border-gray-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleSpeak(msg.content, index)}
                      className="inline-flex items-center gap-1 text-xs text-green-800 hover:text-green-950 font-medium px-2 py-0.5 rounded-md hover:bg-green-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
                    >
                      {speakingIndex === index ? (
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
                </>
              ) : (
                <p className="leading-relaxed text-[15px] whitespace-pre-line break-words">
                  {msg.mode === "voice" ? `🎤 ${msg.content}` : msg.content}
                </p>
              )}
            </div>
          ))}

          {loading && (
            <div role="status" className="self-start text-gray-600 text-sm">
              {t("query", "thinking")}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Staged Image Indicator */}
        {imageFile && (
          <div className="bg-green-50 border-t border-green-200 px-4 py-1.5 text-xs text-green-900 flex items-center justify-between gap-2 flex-shrink-0">
            <span className="truncate">
              📷 Ready to send with your question: <strong>{imageFile.name}</strong>
            </span>
            <button
              type="button"
              onClick={() => setImageFile(null)}
              aria-label="Remove attached image"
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
              className="flex-1 min-w-0 bg-transparent outline-none text-gray-900 placeholder-gray-500 text-[15px]"
            />

            <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
              <label
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-200 cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-green-600"
                title="Upload crop image (JPEG, PNG, WebP up to 5 MB)"
                aria-label="Upload crop image"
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
                title={recording ? "Stop voice input" : "Start voice input"}
                aria-label={recording ? "Stop voice input" : "Start voice input"}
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
            aria-label="Send message"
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
