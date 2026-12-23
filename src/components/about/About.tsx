import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { croppedSize, imageSrcSet, imageUrl } from "../../sanity/client";
import type { About as AboutContent } from "../../sanity/content";
import { SectionHeading } from "../SectionHeading";

type AboutProps = {
  about: AboutContent;
};

const PORTRAIT_WIDTHS = [480, 768, 1080, 1440] as const;

const DROP_CAP =
  "first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:font-primary first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-cream";

const bioComponents: PortableTextComponents = {
  block: {
    normal: ({ children, index }) => <p className={index === 0 ? DROP_CAP : undefined}>{children}</p>,
  },
  marks: {
    link: ({ children, value }) => (
      <a
        href={value?.href}
        className="text-cream underline decoration-cream/40 underline-offset-4 hover:decoration-cream"
        {...(value?.href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {children}
      </a>
    ),
  },
};

/**
 * Magazine-style about: the headshot floats to the far right and the bio
 * wraps around it, then runs full width underneath once it passes the photo.
 * On phones the photo sits full width above the text instead.
 */
export function About({ about }: AboutProps) {
  const { heading, portrait, bio } = about;
  const { width, height } = croppedSize(portrait);

  return (
    // flow-root contains the float when the bio is shorter than the photo.
    <section id="about" className="mx-auto flow-root max-w-5xl px-6 py-24 md:px-12">
      {/* Comes first in the DOM so its top lines up with the heading. */}
      <figure className="m-0 mb-10 sm:float-right sm:mb-6 sm:ml-10 sm:w-[42%] md:max-w-sm">
        <img
          src={imageUrl(portrait, 1080)}
          srcSet={imageSrcSet(portrait, PORTRAIT_WIDTHS)}
          sizes="(min-width: 768px) 384px, (min-width: 640px) 42vw, 100vw"
          alt={portrait.alt}
          width={width}
          height={height}
          loading="lazy"
          className="block h-auto w-full rounded-[3px]"
        />
      </figure>

      <SectionHeading className="text-cream">{heading}</SectionHeading>

      <div className="mt-8 space-y-5 text-lg leading-relaxed text-cream/85">
        <PortableText value={bio} components={bioComponents} />
      </div>
    </section>
  );
}
