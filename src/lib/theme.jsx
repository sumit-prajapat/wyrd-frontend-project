// Theme: follows the system by default and remembers an explicit choice.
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
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system"; // storage blocked: just follow the system
  }
}

export function useTheme() {
  const [choice, setChoice] = useState(readChoice);
  useEffect(() => {
    const root = document.documentElement;
    if (choice === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", choice);
    try {
      if (choice === "system") localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, choice);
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
