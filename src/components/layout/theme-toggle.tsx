"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

import {
  headerActionClassName,
  headerActionIconClassName,
} from "@/components/layout/header-action-styles";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";

const themeStorageKey = "kevaro-theme";

function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;

  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.dataset.theme = theme;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem(themeStorageKey);
    const initialTheme =
      storedTheme === "light" || storedTheme === "dark"
        ? storedTheme
        : getSystemTheme();

    applyTheme(initialTheme);

    const frame = window.requestAnimationFrame(() => {
      setTheme(initialTheme);
      setMounted(true);
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";

    applyTheme(nextTheme);
    localStorage.setItem(themeStorageKey, nextTheme);
    setTheme(nextTheme);
  }

  const nextTheme = theme === "dark" ? "light" : "dark";
  const label = mounted
    ? `Switch to ${nextTheme} theme`
    : "Toggle color theme";

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={mounted ? theme === "dark" : undefined}
      className={cn(headerActionClassName, "relative")}
      onClick={toggleTheme}
    >
      <Sun
        className={cn(
          headerActionIconClassName,
          "absolute transition-opacity duration-standard",
          mounted && theme === "light" ? "opacity-100" : "opacity-0",
        )}
        aria-hidden="true"
      />
      <Moon
        className={cn(
          headerActionIconClassName,
          "transition-opacity duration-standard",
          mounted && theme === "dark" ? "opacity-100" : "opacity-0",
          !mounted && "opacity-100",
        )}
        aria-hidden="true"
      />
    </button>
  );
}
