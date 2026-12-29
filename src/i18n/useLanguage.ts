import { create } from "zustand";

export type AppLanguage = "id" | "en";

const LANG_KEY = "slicebill_lang";

function getInitialLang(): AppLanguage {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === "id" || saved === "en") return saved;
  } catch {
    // Ignore storage errors
  }
  return "id";
}

interface LanguageState {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  lang: getInitialLang(),
  setLang: (lang) => {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore
    }
    set({ lang });
  },
}));
