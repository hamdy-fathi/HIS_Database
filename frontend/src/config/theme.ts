// Where the chosen colour mode is remembered in the browser. The root layout's script reads it
// before the first paint; ThemeSwitch writes it.
export const THEME_STORAGE_KEY = "his-theme";

export type Theme = "light" | "dark";
