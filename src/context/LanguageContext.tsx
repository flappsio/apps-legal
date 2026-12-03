import React, { createContext, useContext, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import i18n from "@/i18n";
import type { TFunction } from "i18next";
import { readPreference, writePreference } from "@/lib/preferenceStorage";

export type Language = "tr" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  isTr: boolean;
  t: TFunction;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const requested = new URLSearchParams(search).get("lang");
  const language: Language = requested === "en" ? "en" : "tr";
  const t = useMemo(() => i18n.getFixedT(language), [language]);

  useEffect(() => {
    document.documentElement.lang = language;
    if (requested === "tr" || requested === "en") {
      writePreference("flappsio_lang", language);
    } else if (readPreference("flappsio_lang") === "en") {
      const params = new URLSearchParams(search);
      params.set("lang", "en");
      navigate({ pathname, search: params.toString(), hash }, { replace: true, preventScrollReset: true });
    }
  }, [hash, language, navigate, pathname, requested, search]);

  const setLanguage = (lang: Language) => {
    writePreference("flappsio_lang", lang);
    const params = new URLSearchParams(search);
    params.set("lang", lang);
    navigate({ pathname, search: params.toString(), hash }, { replace: true, preventScrollReset: true });
  };

  const toggleLanguage = () => {
    const next = language === "tr" ? "en" : "tr";
    setLanguage(next);
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        isTr: language === "tr",
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
