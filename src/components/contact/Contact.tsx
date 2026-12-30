import { memo } from "react";
import type { Contact as ContactContent } from "../../sanity/content";
import { SectionHeading } from "../SectionHeading";
import { ContactIcon, type ContactIconName } from "./ContactIcon";

type ContactProps = {
  contact: ContactContent;
};

type ContactLink = {
  icon: ContactIconName;
  label: string;
  href?: string;
};

/** The page's footer: how to reach Zoe. Memoised because the page around it re-renders on every scroll. */
export const Contact = memo(function Contact({ contact }: ContactProps) {
  const { heading, intro, email, linkedin, imdb, instagram } = contact;
  const links: ContactLink[] = [
    { icon: "email", label: "Email", href: `mailto:${email}` },
    { icon: "linkedin", label: "LinkedIn", href: linkedin },
    { icon: "imdb", label: "IMDb", href: imdb },
    { icon: "instagram", label: "Instagram", href: instagram },
  ];

  return (
    <footer
      id="contact"
      className="relative z-0 scroll-mt-(--nav-height) overflow-x-clip bg-tulip px-6 pt-16 pb-16 text-cream md:px-12"
    >
      {/* The same size and nudge as the Casting and Social headings. */}
      <SectionHeading className="-ml-[0.045em] lg:text-[8.5vw]">{heading}</SectionHeading>
      {intro && (
        <p className="mt-6 max-w-[58ch] text-xl leading-relaxed text-pretty whitespace-pre-line">{intro}</p>
      )}
      <ul aria-label="Contact links" className="mt-10 flex flex-wrap gap-4 lg:gap-5">
        {links.map(({ icon, label, href }) => href && <IconLink key={icon} icon={icon} label={label} href={href} />)}
      </ul>
    </footer>
  );
});

function IconLink({ icon, label, href }: { icon: ContactIconName; label: string; href: string }) {
  const newTab = icon !== "email";
  return (
    <li>
      <a
        href={href}
        title={label}
        {...(newTab ? { target: "_blank", rel: "noreferrer" } : {})}
        className="grid size-14 place-items-center rounded-full bg-cream text-tulip shadow-plate outline-offset-4 outline-current hover:bg-rose focus-visible:outline-2 focus-visible:outline-cream lg:size-16"
      >
        <ContactIcon name={icon} />
        <span className="sr-only">
          {label}
          {newTab && " (new tab)"}
        </span>
      </a>
    </li>
  );
}
