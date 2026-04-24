"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { translations } from "@/app/lib/translations";

const LanguageContext = createContext({
  language: "en",
  toggleLanguage: () => {},
  t: (key) => key,
});

export function useTranslation() {
  return useContext(LanguageContext);
}

export default function LanguageProvider({ children }) {
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    const stored = localStorage.getItem("llbc-lang");
    if (stored && (stored === "en" || stored === "es")) {
      setLanguage(stored);
    } else {
      // Detect browser language
      const browserLang = navigator.language.toLowerCase();
      if (browserLang.startsWith("es")) {
        setLanguage("es");
      }
    }
  }, []);

  const toggleLanguage = () => {
    const newLang = language === "en" ? "es" : "en";
    setLanguage(newLang);
    localStorage.setItem("llbc-lang", newLang);
  };

  const t = (key) => translations[language][key] || key;

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
