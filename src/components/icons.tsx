/** Inline 24×24 stroke icons — no icon package, nothing to keep in sync. */

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const IconBox = () => (
  <svg {...base}>
    <path d="M21 8v8a2 2 0 0 1-1.1 1.8l-7 3.5a2 2 0 0 1-1.8 0l-7-3.5A2 2 0 0 1 3 16V8" />
    <path d="M3.3 7.1l8 4a1.5 1.5 0 0 0 1.4 0l8-4a1 1 0 0 0 0-1.8l-8-3.2a1.5 1.5 0 0 0-1.4 0l-8 3.2a1 1 0 0 0 0 1.8Z" />
  </svg>
);

export const IconSparkle = () => (
  <svg {...base}>
    <path d="M12 3l1.9 4.6L18.5 9.5 13.9 11.4 12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z" />
    <path d="M18.5 15.5l.7 1.7 1.8.8-1.8.7-.7 1.8-.8-1.8-1.7-.7 1.7-.8.8-1.7Z" />
  </svg>
);

export const IconWarning = () => (
  <svg {...base}>
    <path d="M12 9v4" />
    <path d="M12 16.5h.01" />
    <path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" />
  </svg>
);

export const IconLayers = () => (
  <svg {...base}>
    <path d="M12 2.5 2.5 7.2 12 12l9.5-4.8L12 2.5Z" />
    <path d="M2.5 12 12 16.8 21.5 12" />
    <path d="M2.5 16.5 12 21.3l9.5-4.8" />
  </svg>
);

export const IconSearch = () => (
  <svg {...base}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.9-3.9" />
  </svg>
);

export const IconPlus = () => (
  <svg {...base} strokeWidth={2}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconPencil = () => (
  <svg {...base}>
    <path d="M4 20h4L20 8a2.8 2.8 0 0 0-4-4L4 16v4Z" />
    <path d="m14.5 5.5 4 4" />
  </svg>
);

export const IconTrash = () => (
  <svg {...base}>
    <path d="M4 7h16" />
    <path d="M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" />
    <path d="M6 7l.8 12a2 2 0 0 0 2 1.9h6.4a2 2 0 0 0 2-1.9L18 7" />
    <path d="M10.5 11v6M13.5 11v6" />
  </svg>
);

export const IconArrowRight = () => (
  <svg {...base}>
    <path d="M5 12h13" />
    <path d="m12.5 5.5 6.5 6.5-6.5 6.5" />
  </svg>
);
