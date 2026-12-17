import React, { useState, useRef } from "react";
import { IoCloudUpload, IoSend } from "react-icons/io5";
import { FaMicrophone } from "react-icons/fa";
import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const LANGUAGES = [
  { label: "English", speechLang: "en-IN" },
  { label: "Hindi (हिन्दी)", speechLang: "hi-IN" },
  { label: "Tamil (தமிழ்)", speechLang: "ta-IN" },
  { label: "Telugu (తెలుగు)", speechLang: "te-IN" },
  { label: "Kannada (ಕನ್ನಡ)", speechLang: "kn-IN" },
  { label: "Marathi (मराठी)", speechLang: "mr-IN" },
  { label: "Gujarati (ગુજરાતી)", speechLang: "gu-IN" },
];

function Query() {
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [selectedLang, setSelectedLang] = useState(LANGUAGES[0]);
  const recognitionRef = useRef(null);

  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    if (recording && recognitionRef.current) {
      recognitionRef.current.stop();
      setRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = selectedLang.speechLang;
    recognition.interimResults = false;
    recognitionRef.current = recognition;

    recognition.start();
    setRecording(true);

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setQuery("");
      setRecording(false);
      handleSubmit(text, "voice");
    };

    recognition.onerror = (err) => {
      console.error(err);
      setRecording(false);
    };

    recognition.onend = () => {
      setRecording(false);
    };
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      alert("Only JPEG, PNG, and WebP images are allowed.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    setImageFile(file);
    setMessages((prev) => [
      ...prev,
      { type: "user", content: previewUrl, mode: "image", fileName: file.name },
    ]);
  };

  const handleSubmit = async (manualQuery, mode = "text") => {
    const currentQuery = (manualQuery ?? query).trim();
    if (!currentQuery && !imageFile) {
      alert("Please type a question or upload an image.");
      return;
    }

    // Build multi-turn history from prior text/voice/bot turns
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
      formData.append("language", selectedLang.label);

      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Error processing your query.");
      }

      setMessages((prev) => [...prev, { type: "bot", content: data.reply }]);
      setImageFile(null);
    } catch (error) {
      console.error("AI error:", error);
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
    setMessages([]);
    setImageFile(null);
    setQuery("");
  };

  return (
    <main className="w-full flex-1 flex items-center justify-center bg-[#f0f2f0] p-4 sm:p-6">
      <div className="w-full max-w-3xl h-[85vh] bg-[#f9f8f3] shadow-xl rounded-3xl flex flex-col border border-gray-200 overflow-hidden">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border-b border-gray-200 px-4 sm:px-5 py-3 shadow-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-lg sm:text-xl font-semibold text-green-700">
              KrishiAI Chat
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
              Online
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="chat-language" className="sr-only">
              Select language
            </label>
            <select
              id="chat-language"
              value={selectedLang.speechLang}
              onChange={(e) => {
                const found = LANGUAGES.find(
                  (l) => l.speechLang === e.target.value
                );
                if (found) setSelectedLang(found);
              }}
              className="text-sm border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.speechLang} value={lang.speechLang}>
                  {lang.label}
                </option>
              ))}
            </select>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto flex flex-col gap-4 px-4 sm:px-6 py-4">
          {messages.length === 0 && (
            <div className="self-start bg-white shadow-sm px-4 py-3 rounded-2xl border border-gray-200 max-w-[80%] text-gray-800">
              👋 Hello! I'm your AI farming assistant. Ask about crops, weather,
              or upload crop images for instant help.
            </div>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`max-w-[80%] sm:max-w-md px-4 py-3 rounded-2xl shadow-sm ${
                msg.type === "user"
                  ? "self-end bg-green-100 text-gray-900"
                  : "self-start bg-white border border-gray-200 text-gray-800"
              }`}
            >
              {msg.mode === "image" ? (
                <img
                  src={msg.content}
                  alt={msg.fileName || "Uploaded crop"}
                  className="max-w-[200px] rounded-lg shadow-sm"
                />
              ) : (
                <p className="leading-relaxed text-[15px] whitespace-pre-line">
                  {msg.mode === "voice" ? `🎤 ${msg.content}` : msg.content}
                </p>
              )}
            </div>
          ))}

          {loading && (
            <div className="self-start text-gray-500 text-sm">
              KrishiAI is thinking...
            </div>
          )}
        </div>

        {/* Pesticide & Dosage Safety Disclaimer */}
        <div className="bg-amber-50 border-t border-amber-200 px-4 py-2 text-xs text-amber-900 flex-shrink-0">
          ⚠️ <strong>Safety Disclaimer:</strong> AI advice is for general
          guidance only. Always verify pesticide, chemical, and fertilizer
          dosages with a local Krishi Vigyan Kendra (KVK) or certified
          agronomist and follow the product label before application.
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="flex flex-col sm:flex-row items-center gap-3 p-3 sm:p-4 bg-white border-t border-gray-200 flex-shrink-0"
        >
          <div className="flex-1 flex items-center bg-gray-100 border border-gray-300 rounded-full px-3 sm:px-4 py-2 w-full">
            <input
              type="text"
              placeholder="Ask about crops, weather, pests..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-500 text-[15px]"
            />

            <div className="flex items-center gap-2 ml-2">
              <label
                className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full hover:bg-gray-200 cursor-pointer transition-colors"
                title="Upload crop image"
              >
                <IoCloudUpload className="text-[20px] text-gray-700" />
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
                title="Voice input"
                className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-700 transition-all ${
                  recording
                    ? "animate-pulse bg-green-100 border border-green-400"
                    : ""
                }`}
              >
                <FaMicrophone className="text-[18px]" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white transition-colors"
          >
            <IoSend className="text-[20px]" />
          </button>
        </form>
      </div>
    </main>
  );
}

export default Query;
