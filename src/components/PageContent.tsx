import { memo } from "react";
import type { SiteContent } from "../sanity/content";
import { About } from "./about/About";
import { Casting } from "./casting/Casting";
import { Films } from "./films/Films";
import { Frieze, tileAt } from "./Ornament";
import { Social } from "./social/Social";

/** Everything below the splash. Memoised because the page around it re-renders on every scroll. */
export const PageContent = memo(function PageContent({ content }: { content: SiteContent }) {
  const { settings, about, films, casting, social } = content;
  const { tiles } = settings;

  return (
    <>
      <About about={about} tile={tileAt(tiles, 0)} />
      {films && <Films films={films} tiles={tiles} />}
      {casting && <Casting casting={casting} tiles={tiles} />}
      {social && <Social social={social} />}
      <Frieze tiles={tiles} />
    </>
  );
});
