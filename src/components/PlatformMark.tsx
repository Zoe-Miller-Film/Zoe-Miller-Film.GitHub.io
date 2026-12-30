type PlatformMarkProps = {
  platform: "instagram" | "youtube";
};

/** The platform's glyph in the top-left corner of a linked image, so it's clear where it goes before hovering. */
export function PlatformMark({ platform }: PlatformMarkProps) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-3 left-3 grid size-9 place-items-center rounded-full bg-veil/55 text-white backdrop-blur-sm"
    >
      {platform === "instagram" ? (
        <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.25" cy="6.75" r="1.25" className="fill-current stroke-none" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-5 fill-current">
          {/* The play triangle is cut out of the rounded screen. */}
          <path
            fillRule="evenodd"
            d="M6 4.5h12a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5H6a5 5 0 0 1-5-5v-5a5 5 0 0 1 5-5Zm3.75 4v7l6-3.5-6-3.5Z"
          />
        </svg>
      )}
    </span>
  );
}
