import type { CSSProperties, FocusEvent } from "react";
import { imageSrcSet, imageUrl } from "../../sanity/client";
import type { Award, Film, Films as FilmsContent, Tile } from "../../sanity/content";
import { NewTabLink } from "../NewTabLink";
import { PlatformMark } from "../PlatformMark";
import { SectionHeading } from "../SectionHeading";
import { parseSocialUrl } from "../social/parseSocialUrl";
import { TileRow } from "./TileRow";

type FilmsProps = {
  films: FilmsContent;
  /** Three of these, picked at random, sit above each film's title, except on phones. */
  tiles: readonly Tile[];
};

/** Stills are cropped to widescreen around the hotspot so they all match. */
const STILL_ASPECT = 16 / 9;
const STILL_WIDTHS = [480, 768, 1080, 1440, 1920] as const;

/** Grounds for films, in turn. Neighbours contrast. */
const GLAZES = [
  "bg-tulip text-cream",
  "bg-celadon text-veil",
  "bg-dragonfly text-cream",
  "bg-rose text-veil",
  "bg-olive text-cream",
] as const;

/** Every film gets the whole screen to itself, holds there for a moment, then the next slides over it. */
export function Films({ films, tiles }: FilmsProps) {
  if (films.films.length === 0) return null;

  return (
    <section id="films" className="bg-veil">
      <SectionHeading className="px-6 py-16 text-cream md:px-12">{films.heading}</SectionHeading>
      {/* --hold is how far you scroll with a film in place before the next appears. The empty ::after gives the last film one too. */}
      <ul className="flex flex-col [--hold:35svh] [--panel:calc(100svh-var(--nav-height))] [view-timeline:--films] tall:gap-(--hold) tall:after:content-['']">
        {films.films.map((film, i) => (
          <li
            key={film._id}
            className="tall:sticky tall:top-(--nav-height) tall:h-(--panel)"
            onFocus={(event) => revealFocused(event, i)}
          >
            <Scene film={film} index={i} last={i === films.films.length - 1} tiles={tiles} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Tabbing to a film that's covered by a later one scrolls back to it. Browsers think it's in view, so they don't. */
function revealFocused({ currentTarget: item, target }: FocusEvent<HTMLLIElement>, index: number) {
  const list = item.parentElement;
  const { position, top } = getComputedStyle(item);
  if (!list || position !== "sticky" || !target.matches(":focus-visible")) return;
  const step = item.offsetHeight + parseFloat(getComputedStyle(list).rowGap);
  window.scrollTo({ top: window.scrollY + list.getBoundingClientRect().top - parseFloat(top) + index * step });
}

type SceneProps = {
  film: Film;
  index: number;
  last: boolean;
  tiles: readonly Tile[];
};

function Scene({ film, index, last, tiles }: SceneProps) {
  // How far the list has scrolled when film n starts to appear. One --panel later it's in place.
  const arrival = (n: number) => `${n} * (var(--panel) + var(--hold))`;
  const arriving = (n: number): CSSProperties => ({
    animationRange: `cover calc(${arrival(n)}) cover calc(${arrival(n)} + var(--panel))`,
  });

  return (
    <article
      className={`relative grid size-full grid-cols-1 content-center gap-6 overflow-clip px-6 py-10 md:px-12 lg:grid-cols-[min(64vw,calc((var(--panel)-6rem)*16/9))_minmax(0,34rem)] lg:justify-center lg:gap-12 ${
        GLAZES[index % GLAZES.length]
      }`}
    >
      <div
        className="w-[min(100%,calc(52svh*16/9))] scrolly:tall:animate-unveil scrolly:tall:[animation-timeline:--films] lg:w-full"
        style={arriving(index)}
      >
        <FilmStill film={film} />
      </div>
      {/* As tall as the still beside it: the tiles line up with its top edge, the text with its bottom. */}
      <div className="@container flex flex-col justify-between gap-6">
        <TileRow tiles={tiles} className="hidden max-w-sm md:grid lg:max-w-none" />
        <div>
          <h3 className="m-0 font-primary text-[clamp(2.25rem,min(15cqi,9svh),5.5rem)] leading-[1.02] font-bold tracking-[-0.01em] text-balance uppercase">
            {film.title}
          </h3>
          <p className="mt-3 text-xl italic lg:mt-5 lg:text-2xl">{film.role}</p>
          {film.description && (
            <p className="mt-2 max-w-[34em] text-base text-pretty whitespace-pre-line sm:text-lg lg:max-2xl:text-base 2xl:text-xl">{film.description}</p>
          )}
          <Awards awards={film.awards} className="mt-4 text-base sm:text-lg lg:max-2xl:text-base 2xl:text-xl" />
        </div>
      </div>
      {/* Dims the film while the next slides over it. A fading layer, because a filter would repaint the whole scene. */}
      {!last && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-veil opacity-0 scrolly:tall:animate-dim scrolly:tall:[animation-timeline:--films]"
          style={arriving(index + 1)}
        />
      )}
    </article>
  );
}

/** Opens the film in a new tab if it has a link. */
function FilmStill({ film: { title, still, url } }: { film: Film }) {
  const image = (
    <img
      src={imageUrl(still, 1080, STILL_ASPECT)}
      srcSet={imageSrcSet(still, STILL_WIDTHS, STILL_ASPECT)}
      sizes="(min-width: 1024px) min(64vw, 160svh), min(100vw, 93svh)"
      alt={still.alt}
      width={1600}
      height={900}
      // Loads up front, behind the splash tiles, so it's ready before it's scrolled to.
      fetchPriority="low"
      className="block aspect-video h-auto w-full rounded-[3px] object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
    />
  );
  if (!url) return image;

  return (
    <NewTabLink href={url} label={`Watch ${title}`}>
      {image}
      {parseSocialUrl(url)?.platform === "youtube" && <PlatformMark platform="youtube" />}
    </NewTabLink>
  );
}

/** Takes its colour from the surrounding text so it works on any ground. */
function Awards({ awards, className = "" }: { awards: Award[]; className?: string }) {
  if (awards.length === 0) return null;
  return (
    <ul aria-label="Awards" className={`space-y-1.5 ${className}`}>
      {awards.map((award) => (
        <li key={award._key} className="flex gap-2.5">
          <span aria-hidden="true" className="opacity-60">
            ✦
          </span>
          <span>
            <span className="font-semibold">{award.name}</span>
            {award.festival && <span className="opacity-85">, {award.festival}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
