"use client"; // reads and changes the colour mode on <html>

import { useSyncExternalStore } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { THEME_STORAGE_KEY, type Theme } from "@/config/theme";
import { cn } from "@/lib/cn";

const options: { theme: Theme; label: string; icon: IconName }[] = [
  { theme: "light", label: "Day", icon: "sun" },
  { theme: "dark", label: "Night", icon: "moon" },
];

// The mode lives on <html data-theme>, set before paint by the root layout's script.
// useSyncExternalStore reads it, and re-renders when it changes (e.g. in another switch on the page).
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function getTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked (private windows); the mode still changes for this visit.
  }
}

type ThemeSwitchProps = {
  compact?: boolean; // the sun and moon only; their names are still read out
  className?: string;
};

// Day | Night, as a small navy sign with the current mode in mustard.
export function ThemeSwitch({ compact = false, className }: ThemeSwitchProps) {
  const current = useSyncExternalStore(subscribe, getTheme, () => "light" as Theme);

  return (
    <div role="group" aria-label="Colour mode" className={cn("flex shrink-0 gap-1 rounded-[4px] bg-sign p-1", className)}>
      {options.map((option) => {
        const isCurrent = option.theme === current;
        return (
          <button
            key={option.theme}
            type="button"
            aria-pressed={isCurrent}
            title={compact ? option.label : undefined}
            onClick={() => setTheme(option.theme)}
            className={cn(
              "flex h-10 cursor-pointer items-center gap-1.5 rounded-[3px] px-3 text-base font-semibold transition-colors duration-150",
              isCurrent ? "bg-sign-current text-navy" : "text-on-sign hover:bg-door",
            )}
          >
            <Icon name={option.icon} className="size-4" />
            <span className={cn(compact && "sr-only")}>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
