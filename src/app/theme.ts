// Reads, applies and toggles the theme (docs/ARCHITECTURE.md section 6).
// The inline script in index.html sets the first theme before paint; this module takes over after that.

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const listeners = new Set<() => void>();
let systemQuery: MediaQueryList | undefined;

// Set once the visitor picks a theme on this visit, even if localStorage can't save the choice.
let choseThisVisit = false;

function savedTheme(): Theme | undefined {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : undefined;
  } catch {
    return undefined;
  }
}

function apply(theme: Theme): void {
  const root = document.documentElement;
  // Every color switches at once. Without this, controls with a hover transition would
  // fade into the new theme 120ms behind the page.
  root.dataset.themeSwitching = "";
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  listeners.forEach((listener) => listener());
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.themeSwitching));
}

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/** Applies and saves an explicit choice. After that, system changes no longer move the theme. */
export function setTheme(theme: Theme): void {
  choseThisVisit = true;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage is blocked, so the choice lasts for this visit only.
  }
  apply(theme);
}

// Until the visitor picks a theme, the page follows the system setting live.
function followSystem(event: MediaQueryListEvent): void {
  if (choseThisVisit || savedTheme() !== undefined) return;
  apply(event.matches ? "dark" : "light");
}

function subscribe(listener: () => void): () => void {
  systemQuery ??= window.matchMedia("(prefers-color-scheme: dark)");
  if (listeners.size === 0) systemQuery.addEventListener("change", followSystem);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) systemQuery?.removeEventListener("change", followSystem);
  };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, currentTheme);
}
