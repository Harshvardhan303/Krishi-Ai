import React, { useState, useEffect } from "react";

const TypingText = () => {
  const text = "Ask about crops, pests, or weather…";
  const [displayText, setDisplayText] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setDisplayText(text.slice(0, index + 1));
      index++;
      if (index === text.length) clearInterval(interval);
    }, 70); // typing speed
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="flex-1 text-center text-white font-bold text-[1.2rem] transition-all group-hover:text-[1.25rem]">
      {displayText}
    </span>
  );
};

export default TypingText;
