"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import viDict from "./vi.json";
import enDict from "./en.json";
import { StorageKeys } from "../constants/defaults";

export type Locale = "vi" | "en";

type TranslationTree = { [key: string]: string | TranslationTree };

const dictionaries: Record<Locale, TranslationTree> = {
  vi: viDict as TranslationTree,
  en: enDict as TranslationTree,
};

const LOCALE_EVENT_NAME = "bunny_cove_locale_change";

export interface I18nContextType {
  locale: Locale;
  setLocale: (newLocale: Locale) => void;
  t: (
    key: string,
    paramsOrFallback?: Record<string, string | number> | string,
    fallback?: string
  ) => string;
}

const I18nContext = createContext<I18nContextType | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("vi");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(StorageKeys.locale) as Locale;
      if (saved && (saved === "vi" || saved === "en")) {
        setLocaleState(saved);
      }
    } catch {
      // Ignore localStorage errors
    }

    const handleLocaleChange = (e: Event) => {
      const customEvent = e as CustomEvent<Locale>;
      if (customEvent.detail && (customEvent.detail === "vi" || customEvent.detail === "en")) {
        setLocaleState(customEvent.detail);
      }
    };

    window.addEventListener(LOCALE_EVENT_NAME, handleLocaleChange);
    return () => {
      window.removeEventListener(LOCALE_EVENT_NAME, handleLocaleChange);
    };
  }, []);

  const setLocale = useCallback((newLocale: Locale) => {
    try {
      localStorage.setItem(StorageKeys.locale, newLocale);
    } catch {
      // Ignore
    }
    setLocaleState(newLocale);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent<Locale>(LOCALE_EVENT_NAME, { detail: newLocale })
      );
    }
  }, []);

  const t = useCallback(
    (
      key: string,
      paramsOrFallback?: Record<string, string | number> | string,
      fallback?: string
    ): string => {
      const isParamsObject =
        paramsOrFallback && typeof paramsOrFallback === "object";
      const params = isParamsObject ? paramsOrFallback : undefined;
      const defaultText = isParamsObject
        ? fallback
        : (paramsOrFallback as string | undefined) ?? fallback;

      const dict = dictionaries[locale] || dictionaries.vi;
      const keys = key.split(".");
      let current: unknown = dict;

      for (const k of keys) {
        if (
          current &&
          typeof current === "object" &&
          k in (current as Record<string, unknown>)
        ) {
          current = (current as Record<string, unknown>)[k];
        } else {
          current = defaultText ?? key;
          break;
        }
      }

      let result =
        typeof current === "string" ? current : (defaultText ?? key);

      if (params) {
        Object.entries(params).forEach(([paramKey, paramValue]) => {
          result = result.replaceAll(`{${paramKey}}`, String(paramValue));
        });
      }

      return result;
    },
    [locale]
  );

  const contextValue = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t]
  );

  return React.createElement(I18nContext.Provider, { value: contextValue }, children);
}

export function useI18n(): I18nContextType {
  const context = useContext(I18nContext);
  if (context) {
    return context;
  }

  // Fallback in case of SSR or component outside provider
  const fallbackT = (
    key: string,
    paramsOrFallback?: Record<string, string | number> | string,
    fallback?: string
  ): string => {
    const isParamsObject =
      paramsOrFallback && typeof paramsOrFallback === "object";
    const defaultText = isParamsObject
      ? fallback
      : (paramsOrFallback as string | undefined) ?? fallback;
    return defaultText ?? key;
  };

  return {
    locale: "vi",
    setLocale: () => {},
    t: fallbackT,
  };
}
