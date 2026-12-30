import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { SiteContent } from "../sanity/content";
import { embeddablePosts } from "./social/Social";

type Section = {
  /** The id of the section's element. */
  id: string;
  label: string;
};

/** The sections on the page, leaving out any that are hidden because they're empty. */
function sectionsOf({ about, films, casting, social, contact }: SiteContent): Section[] {
  const sections: Section[] = [{ id: "about", label: about.heading }];
  if (films && films.films.length > 0) sections.push({ id: "films", label: films.heading });
  if (casting && casting.credits.length > 0) sections.push({ id: "casting", label: casting.heading });
  if (social && embeddablePosts(social).length > 0) sections.push({ id: "social", label: social.heading });
  if (contact) sections.push({ id: "contact", label: contact.heading });
  return sections;
}

type SectionNavProps = {
  content: SiteContent;
  height: number;
  /** Fades in once the tiles dock. Unreachable before then. */
  visible: boolean;
};

/** Links to each section, on the right of the docked tile band. A glazed plate slides to the current one. */
export function SectionNav({ content, height, visible }: SectionNavProps) {
  const [sections] = useState(() => sectionsOf(content));
  const [current, setCurrent] = useState(sections[0].id);
  const listRef = useRef<HTMLUListElement>(null);
  const [plate, setPlate] = useState({ left: 0, width: 0 });

  // The content arrives after the browser has already tried to follow the URL's #section.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (sections.some((s) => s.id === id)) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, [sections]);

  // The current section is the last one to have passed a third of the way up the screen.
  useEffect(() => {
    const update = () => {
      const line = window.innerHeight / 3;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const reached = sections.filter(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top !== undefined && top <= line;
      });
      // A short last section may never get that far up.
      setCurrent(((atBottom ? sections : reached).at(-1) ?? sections[0]).id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  // Keeps the plate under the current link, including when a web font or breakpoint changes the links' widths.
  useLayoutEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !link) return;
    const measure = () => setPlate({ left: link.offsetLeft, width: link.offsetWidth });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    observer.observe(link);
    return () => observer.disconnect();
  }, [current]);

  return (
    <nav
      aria-label="Sections"
      className={`fixed top-0 right-0 z-20 flex items-center pr-2 max-[370px]:pr-1 transition-[opacity,visibility] duration-300 sm:pr-4 ${
        visible ? "" : "invisible opacity-0"
      }`}
      style={{ height }}
    >
      <ul ref={listRef} className="relative flex h-[72%] rounded-[3px] bg-veil/85 p-1 shadow-plate">
        <li
          aria-hidden="true"
          className="absolute inset-y-1 left-0 rounded-[2px] bg-cream shadow-plate motion-safe:transition-[translate,width] motion-safe:duration-400 motion-safe:ease-[cubic-bezier(0.3,0.9,0.3,1)]"
          style={{ translate: plate.left, width: plate.width }}
        />
        {sections.map(({ id, label }) => (
          <li key={id} className="flex">
            <a
              href={`#${id}`}
              aria-current={id === current ? "location" : undefined}
              className="relative flex items-center rounded-[2px] px-2 font-primary text-sm font-semibold tracking-wide whitespace-nowrap text-cream uppercase decoration-2 underline-offset-4 outline-cream transition-colors duration-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=location]:text-veil aria-[current=location]:no-underline max-[520px]:px-1 max-[520px]:text-[13px] max-[420px]:text-xs max-[385px]:text-[11px] max-[345px]:px-0.5 max-[345px]:text-[10px] sm:px-4 sm:text-lg lg:px-5 lg:text-xl"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
