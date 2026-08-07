/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { translations } from "../i18n/translations";
import {
  formatDate as formatEnglishDate,
  formatDateTime as formatEnglishDateTime,
} from "../utils/dateFormatters";

const LANGUAGE_STORAGE_KEY = "preferredLanguage";
const DEFAULT_LANGUAGE = "en";
const SUPPORTED_LANGUAGES = ["en", "ar"];

const LanguageContext = createContext(null);

const getInitialLanguage = () => {
  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);

  if (SUPPORTED_LANGUAGES.includes(savedLanguage)) {
    return savedLanguage;
  }

  return DEFAULT_LANGUAGE;
};

const getNestedValue = (source, path) => {
  return path.split(".").reduce((current, segment) => current?.[segment], source);
};

const interpolate = (value, params = {}) => {
  if (typeof value !== "string") return value;

  return value.replace(/\{\{(\w+)\}\}/g, (_, key) => params[key] ?? "");
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(getInitialLanguage);
  const isRTL = language === "ar";

  useEffect(() => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language;
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
  }, [language, isRTL]);

  const value = useMemo(() => {
    const t = (key, params) => {
      const translatedValue =
        getNestedValue(translations[language], key) ??
        getNestedValue(translations[DEFAULT_LANGUAGE], key) ??
        key;

      return interpolate(translatedValue, params);
    };

    const formatNumber = (number) =>
      new Intl.NumberFormat(language).format(Number(number ?? 0));

    const formatMoney = (number) =>
      new Intl.NumberFormat(language, {
        style: "currency",
        currency: "EGP",
        maximumFractionDigits: 0,
      }).format(Number(number ?? 0));

    const formatDate = (date) => {
      if (language === "en") {
        return formatEnglishDate(date);
      }

      return new Intl.DateTimeFormat(language).format(new Date(date));
    };

    const formatDateTime = (date) => {
      if (language === "en") {
        return formatEnglishDateTime(date);
      }

      return new Intl.DateTimeFormat(language, {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(date));
    };

    return {
      language,
      setLanguage,
      isRTL,
      t,
      formatNumber,
      formatMoney,
      formatDate,
      formatDateTime,
    };
  }, [language, isRTL]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
};
