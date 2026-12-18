// Small stroke icons for the sidebar and controls. 20x20, currentColor.
const PATHS = {
  all: "M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z",
  shoots: "M2.5 6.5h3l1.5-2h6l1.5 2h3v9h-15zM10 13.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5z",
  post: "M3 4.5h14v11H3zM3 8h14M7 4.5v3.5M11 4.5v3.5M8.5 10.5v3l3-1.5z",
  deliveries: "M10 2.5l7 3.75v7.5L10 17.5l-7-3.75v-7.5zM3 6.25l7 3.75 7-3.75M10 10v7.5",
  admin: "M7 9a2.75 2.75 0 1 0 0-5.5A2.75 2.75 0 0 0 7 9zM2 16.5c0-2.75 2.25-4.5 5-4.5s5 1.75 5 4.5M13.5 9a2.25 2.25 0 1 0 0-4.5M14.5 12.2c1.9.4 3.5 1.8 3.5 4.3",
  hiring: "M8 9a2.75 2.75 0 1 0 0-5.5A2.75 2.75 0 0 0 8 9zM3 16.5c0-2.75 2.25-4.5 5-4.5s5 1.75 5 4.5M15.5 6.5v5M13 9h5",
  client: "M10 10.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  menu: "M3 5.5h14M3 10h14M3 14.5h14",
  search: "M8.75 14.5a5.75 5.75 0 1 0 0-11.5 5.75 5.75 0 0 0 0 11.5zM17 17l-4.2-4.2",
  arrow: "M4 10h12M11 5l5 5-5 5",
  close: "M5 5l10 10M15 5L5 15",
  download: "M10 3.5v9M6 9l4 4 4-4M4 16h12",
};

export default function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor"
         strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
