import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { croppedSize, imageSrcSet, imageUrl } from "../../sanity/client";
import type { About as AboutContent, SiteImage, Tile } from "../../sanity/content";
import { SwivelTile } from "../Ornament";
import { SectionHeading } from "../SectionHeading";

type AboutProps = {
  about: AboutContent;
  /** Turns on top of the portrait's corner. */
  tile: Tile;
};

const PORTRAIT_WIDTHS = [480, 768, 1080, 1440, 1920] as const;

const bioComponents: PortableTextComponents = {
  marks: {
    link: ({ children, value }) => (
      <a
        href={value?.href}
        className="underline underline-offset-4 hover:decoration-2"
        {...(value?.href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {children}
      </a>
    ),
  },
};

/** Heading and bio beside a portrait that fills the section's full height, or stacked on phones. */
export function About({ about, tile }: AboutProps) {
  const { heading, portrait, bio } = about;

  return (
    <section
      id="about"
      className="relative grid gap-x-12 gap-y-6 overflow-clip bg-rose px-6 pt-12 pb-16 text-veil md:grid-cols-12 md:grid-rows-[auto_1fr] md:py-0 md:pr-0 md:pl-12"
    >
      {/* Above the portrait, so a longer heading runs over it rather than under. */}
      <SectionHeading className="relative z-1 md:col-span-7 md:pt-12">{heading}</SectionHeading>
      <div className="relative md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1">
        <Portrait portrait={portrait} />
        <SwivelTile tile={tile} className="bottom-12 -left-8 w-1/4 max-md:hidden" />
      </div>
      <div className="max-w-[52ch] space-y-4 self-end text-lg leading-relaxed text-pretty md:col-span-7 md:col-start-1 md:row-start-2 md:pb-16 lg:text-xl lg:leading-relaxed">
        <PortableText value={bio} components={bioComponents} />
      </div>
    </section>
  );
}

function Portrait({ portrait }: { portrait: SiteImage }) {
  const { width, height } = croppedSize(portrait);
  return (
    <img
      src={imageUrl(portrait, 1080)}
      srcSet={imageSrcSet(portrait, PORTRAIT_WIDTHS)}
      sizes="(min-width: 768px) 60vw, 100vw"
      alt={portrait.alt}
      width={width}
      height={height}
      // Loads up front, behind the splash tiles, so it's ready before it's scrolled to.
      fetchPriority="low"
      className="relative block h-auto w-full rounded-[3px] shadow-plate md:h-full md:rounded-none md:object-cover"
    />
  );
}
