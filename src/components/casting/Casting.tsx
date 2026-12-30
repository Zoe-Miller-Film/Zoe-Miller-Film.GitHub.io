import type { Casting as CastingContent, CastingCredit, Tile } from "../../sanity/content";
import { Ornament, tileAt } from "../Ornament";
import { SectionHeading } from "../SectionHeading";

type CastingProps = {
  casting: CastingContent;
  /** The first three sit in a row under the description. */
  tiles: readonly Tile[];
};

/**
 * What the job is on the left, staying in view while the credits run past it, with a row of tiles
 * underneath that the next section slides up over. Stacked on narrower screens.
 */
export function Casting({ casting: { heading, role, description, credits }, tiles }: CastingProps) {
  if (credits.length === 0) return null;

  return (
    <section id="casting" className="relative bg-dragonfly px-6 pt-16 pb-24 text-cream md:px-12 lg:pb-10">
      {/* The same size as the Social heading. Both are nudged left to cancel the blank space built into big letters, so they line up with the text below. */}
      <SectionHeading className="-ml-[0.045em] lg:text-[8.5vw]">{heading}</SectionHeading>
      <div className="mt-10 grid gap-x-16 gap-y-12 lg:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="self-start lg:sticky lg:top-[calc(var(--nav-height)+3rem)]">
          <h3 className="m-0 text-3xl italic lg:text-4xl">{role}</h3>
          {description && (
            <p className="mt-4 max-w-[46ch] text-lg leading-relaxed text-pretty whitespace-pre-line lg:text-xl lg:leading-relaxed">
              {description}
            </p>
          )}
          <TileRow tiles={tiles} />
        </div>
        <ul aria-label="Casting credits" className="border-t border-cream/30 lg:mb-14">
          {credits.map((credit) => (
            <Credit key={credit._key} credit={credit} />
          ))}
        </ul>
      </div>
    </section>
  );
}

const ROW_LENGTH = 3;

/**
 * On wide screens it hangs below the sticky text without adding to its height, so the text stays put
 * until the next section has covered the tiles. That relies on the gap above the row matching the
 * section's bottom padding (both 10).
 */
function TileRow({ tiles }: { tiles: readonly Tile[] }) {
  return (
    <div
      aria-hidden="true"
      className="mt-8 grid max-w-md grid-cols-3 gap-2 lg:absolute lg:inset-x-0 lg:top-full lg:mt-10"
    >
      {Array.from({ length: ROW_LENGTH }, (_, i) => (
        <Ornament key={i} tile={tileAt(tiles, i)} className="aspect-square" />
      ))}
    </div>
  );
}

function Credit({ credit: { title, format, note, url } }: { credit: CastingCredit }) {
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-b border-cream/30 py-4 lg:py-5">
      <div>
        <p className="m-0 font-primary text-2xl leading-tight font-semibold text-balance uppercase sm:text-3xl lg:text-4xl">
          {url ? <CreditLink href={url}>{title}</CreditLink> : title}
        </p>
        {note && <p className="mt-1.5 text-base sm:text-lg">{note}</p>}
      </div>
      {format && <p className="m-0 text-lg italic lg:text-xl">{format}</p>}
    </li>
  );
}

/** A title that opens in a new tab. The round arrow badge marks which credits can be clicked. */
function CreditLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group rounded-[2px] decoration-2 underline-offset-6 outline-offset-4 outline-current hover:underline focus-visible:outline-2"
    >
      {children}
      <span className="sr-only"> (new tab)</span>
      {/* The no-break space keeps the arrow on the same line as the last word. */}
      {"\u00a0"}
      <span
        aria-hidden="true"
        className="inline-grid size-[0.85em] place-items-center rounded-full bg-cream align-[0.14em] text-dragonfly transition-transform duration-300 ease-out motion-safe:group-hover:scale-115"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-[0.55em] fill-none stroke-current stroke-3 [stroke-linecap:round] [stroke-linejoin:round]"
        >
          <path d="M7 17 17 7M9 7h8v8" />
        </svg>
      </span>
    </a>
  );
}
