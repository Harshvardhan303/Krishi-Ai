import React, { createContext, useContext, useState, useMemo, useCallback } from "react";
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from "../i18n/translations";

const STORAGE_KEY = "krishiai_lang";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [langCode, setLangCodeState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return "en";
  });

  const setLangCode = useCallback((nextCode) => {
    if (!SUPPORTED_LANGUAGES.some((l) => l.code === nextCode)) return;
    setLangCodeState(nextCode);
    try {
      localStorage.setItem(STORAGE_KEY, nextCode);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const currentLanguage = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === langCode) || SUPPORTED_LANGUAGES[0],
    [langCode]
  );

  const t = useCallback(
    (section, key) => {
      const localized = TRANSLATIONS[langCode]?.[section]?.[key];
      if (localized !== undefined) return localized;
      return TRANSLATIONS.en?.[section]?.[key] ?? key;
    },
    [langCode]
  );

  const value = useMemo(
    () => ({
      langCode,
      setLangCode,
      currentLanguage,
      languages: SUPPORTED_LANGUAGES,
      t,
    }),
    [langCode, setLangCode, currentLanguage, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used inside a LanguageProvider");
  }
  return ctx;
}
