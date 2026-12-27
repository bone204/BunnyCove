"use client";

import { useI18n } from "./useI18n";

export function useLocalizedError() {
  const { t } = useI18n();

  const getLocalizedError = (code?: string): string => {
    if (code) {
      const cleanCode = code.toLowerCase();
      const localized = t(`errors.${cleanCode}`, "");

      if (localized && localized !== `errors.${cleanCode}`) {
        return localized;
      }
    }

    return t("errors.server_error");
  };

  return { getLocalizedError };
}
