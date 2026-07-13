import { ref, watch } from "vue";

type Theme = "dark" | "light";
const STORAGE_KEY = "hydra-theme";

function getInitialTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme: Theme) {
  const html = document.documentElement;
  html.classList.toggle("dark", theme === "dark");
  localStorage.setItem(STORAGE_KEY, theme);
}

const isDark = ref<boolean>(true);

// Initialize immediately (runs once when module loads)
const initial = getInitialTheme();
isDark.value = initial === "dark";
applyTheme(initial);

watch(isDark, (dark) => applyTheme(dark ? "dark" : "light"));

export function useTheme() {
  function toggle() {
    isDark.value = !isDark.value;
  }
  return { isDark, toggle };
}
