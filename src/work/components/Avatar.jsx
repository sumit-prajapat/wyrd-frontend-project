// Each person keeps one tint everywhere (chips, rows, panel, team page), so
// "that's Mihir's" reads before the initials do. The hue comes from the
// initials, so it is stable across reloads and datasets.
const HUES = [18, 42, 160, 200, 230, 275, 320, 95];

export function hueFor(initials) {
  let h = 0;
  for (const c of initials) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return HUES[h % HUES.length];
}

export default function Avatar({ initials, size, label }) {
  return (
    <span
      className={`avatar${size ? ` avatar-${size}` : ""}`}
      style={{ "--hue": hueFor(initials) }}
      aria-hidden={label ? undefined : "true"}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {initials}
    </span>
  );
}
