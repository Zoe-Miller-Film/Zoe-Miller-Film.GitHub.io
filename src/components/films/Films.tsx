import { imageSrcSet, imageUrl } from "../../sanity/client";
import type { Film, Films as FilmsContent } from "../../sanity/content";
import { SectionHeading } from "../SectionHeading";

type FilmsProps = {
  films: FilmsContent;
};

/** Stills are cropped to widescreen around the hotspot so the grid lines up. */
const STILL_ASPECT = 16 / 9;
const STILL_WIDTHS = [480, 768, 1080, 1440] as const;

/** The films Zoe has worked on, two to a row on wider screens. */
export function Films({ films }: FilmsProps) {
  if (films.films.length === 0) return null;

  return (
    <section id="films" className="mx-auto max-w-5xl px-6 pb-24 md:px-12">
      <div className="border-t border-cream/15 pt-24">
        <SectionHeading className="text-cream">{films.heading}</SectionHeading>

        <ul className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-2">
          {films.films.map((film) => (
            <li key={film._id}>
              <FilmCard film={film} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FilmCard({ film }: { film: Film }) {
  const { title, role, description, still, awards } = film;

  return (
    <article>
      <img
        src={imageUrl(still, 1080, STILL_ASPECT)}
        srcSet={imageSrcSet(still, STILL_WIDTHS, STILL_ASPECT)}
        sizes="(min-width: 1024px) 440px, (min-width: 768px) 45vw, 100vw"
        alt={still.alt}
        width={1600}
        height={900}
        loading="lazy"
        className="block aspect-video h-auto w-full rounded-[3px] object-cover"
      />

      <h3 className="mt-5 font-primary text-2xl leading-tight font-medium tracking-[0.04em] uppercase">{title}</h3>
      <p className="mt-1 text-lg text-cream/70 italic">{role}</p>
      {description && <p className="mt-3 text-pretty whitespace-pre-line text-cream/85">{description}</p>}

      {awards.length > 0 && (
        <ul aria-label="Awards" className="mt-4 space-y-1.5 text-cream/85">
          {awards.map((award) => (
            <li key={award._key} className="flex gap-2.5">
              <span aria-hidden="true" className="text-cream/50">
                ✦
              </span>
              <span>
                <span className="font-semibold">{award.name}</span>
                {award.festival && <span className="text-cream/70">, {award.festival}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
