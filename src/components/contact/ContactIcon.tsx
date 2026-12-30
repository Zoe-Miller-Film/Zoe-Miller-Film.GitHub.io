import type { ReactNode } from "react";

export type ContactIconName = "email" | "linkedin" | "imdb" | "instagram";

/** Drawn on a 24-unit grid with the same line weight. */
const GLYPHS: Record<ContactIconName, ReactNode> = {
  email: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="m3 7 9 6.5L21 7" />
    </>
  ),
  linkedin: (
    <>
      <path d="M5.5 10v10M11 20V10M11 14.5a4 4 0 0 1 8 0V20" className="stroke-3 [stroke-linecap:butt]" />
      <circle cx="5.5" cy="5.5" r="2" className="fill-current stroke-none" />
    </>
  ),
  imdb: (
    <>
      <rect x="1" y="5" width="22" height="14" rx="2.5" className="fill-current stroke-none" />
      <text
        x="12"
        y="15.4"
        textAnchor="middle"
        textLength="17"
        lengthAdjust="spacingAndGlyphs"
        className="fill-cream stroke-none font-primary text-[9.5px] font-bold"
      >
        IMDb
      </text>
    </>
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.25" cy="6.75" r="1.25" className="fill-current stroke-none" />
    </>
  ),
};

export function ContactIcon({ name }: { name: ContactIconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-7 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] lg:size-8"
    >
      {GLYPHS[name]}
    </svg>
  );
}
