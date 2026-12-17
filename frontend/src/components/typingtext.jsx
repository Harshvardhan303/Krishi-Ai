import React, { useState, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";

const TypingText = () => {
  const { t, langCode } = useLanguage();
  const text = t("home", "typingPrompt");
  const [displayText, setDisplayText] = useState("");

  useEffect(() => {
    setDisplayText("");
    let index = 0;
    const interval = setInterval(() => {
      setDisplayText(text.slice(0, index + 1));
      index++;
      if (index >= text.length) clearInterval(interval);
    }, 55);
    return () => clearInterval(interval);
  }, [text, langCode]);

  return (
    <span className="flex-1 text-center text-white font-bold text-sm sm:text-base md:text-lg transition-all">
      {displayText}
    </span>
  );
};

export default TypingText;
