"use client"; // reads and changes the colour mode on <html>

import { useSyncExternalStore } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { THEME_STORAGE_KEY, type Theme } from "@/config/theme";
import { cn } from "@/lib/cn";

const options: { theme: Theme; label: string; icon: IconName }[] = [
  { theme: "light", label: "Light", icon: "sun" },
  { theme: "dark", label: "Dark", icon: "moon" },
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

const toneClasses = {
  // On the sidebar and the deep teal brand panels.
  onBrand: { track: "bg-switch", option: "text-switch-ink hover:text-side-ink", current: "bg-switch-active text-switch-active-ink" },
  // On a plain card or page surface.
  onSurface: { track: "bg-line-2", option: "text-muted hover:text-ink", current: "bg-surface text-ink" },
};

type ThemeSwitchProps = {
  tone?: keyof typeof toneClasses;
  className?: string;
};

// Light | Dark, as two pressed/unpressed buttons.
export function ThemeSwitch({ tone = "onBrand", className }: ThemeSwitchProps) {
  const current = useSyncExternalStore(subscribe, getTheme, () => "light" as Theme);

  return (
    <div role="group" aria-label="Colour mode" className={cn("flex gap-0.5 rounded-full p-[3px]", toneClasses[tone].track, className)}>
      {options.map((option) => {
        const isCurrent = option.theme === current;
        return (
          <button
            key={option.theme}
            type="button"
            aria-pressed={isCurrent}
            onClick={() => setTheme(option.theme)}
            className={cn(
              "flex h-[34px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors duration-200",
              isCurrent ? cn(toneClasses[tone].current, "shadow-sm") : toneClasses[tone].option,
            )}
          >
            <Icon name={option.icon} className="size-[15px]" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
