import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSettingsStore = create(
  persist(
    (set) => ({
      theme: "light",
      language: "ar",

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === "light" ? "dark" : "light",
        })),

      setLanguage: (lang) => set({ language: lang }),
    }),
    {
      name: "uniaxis-settings-storage",
    }
  )
);