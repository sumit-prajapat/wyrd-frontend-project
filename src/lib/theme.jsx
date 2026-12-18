// Theme: light by default, whatever the visitor's system is set to. Light,
// Auto (follow the system) and Dark are all remembered once picked.
// The same key is used on both pages, so a choice made on one carries to the
// other. index.html and work.html apply the stored theme in an inline script
// before React loads, so there is no flash of the wrong theme.
import { useEffect, useState } from "react";

const KEY = "allwork.theme";
const CHOICES = [
  ["light", "Light"],
  ["system", "Auto"],
  ["dark", "Dark"],
];

function readChoice() {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "system" ? v : "light";
  } catch {
    return "light"; // storage blocked: use the default
  }
}

export function useTheme() {
  const [choice, setChoice] = useState(readChoice);
  useEffect(() => {
    const root = document.documentElement;
    if (choice === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", choice);
    try {
      localStorage.setItem(KEY, choice);
    } catch { /* the choice just won't persist */ }
  }, [choice]);
  return [choice, setChoice];
}

export function ThemeSwitch({ choice, onChange }) {
  return (
    <div className="switch" role="group" aria-label="Theme">
      {CHOICES.map(([value, label]) => (
        <button key={value} type="button" aria-pressed={choice === value} onClick={() => onChange(value)}>
          {label}
        </button>
      ))}
    </div>
  );
}
