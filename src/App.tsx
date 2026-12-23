import { use, useEffect, type CSSProperties } from "react";
import { About } from "./components/about/About";
import { Films } from "./components/films/Films";
import { Social } from "./components/social/Social";
import { TileBackground } from "./components/TileBackground";
import { useElementSize } from "./hooks/useElementSize";
import { useScrollY } from "./hooks/useScrollY";
import { useTileGrid } from "./hooks/useTileGrid";
import { useViewportSize } from "./hooks/useViewportSize";
import { siteContent } from "./sanity/content";

/** Rendered height of the nameplate once docked, as a fraction of the nav's height. */
const DOCKED_NAME_RATIO = 0.72;
const NAV_PADDING_X = 24;

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function App() {
  const { settings, about, films, social } = use(siteContent);
  const viewport = useViewportSize();
  const scrollY = useScrollY();
  const { navHeight } = useTileGrid();
  const [headerRef, header] = useElementSize<HTMLElement>();
  const [nameRef, name] = useElementSize<HTMLHeadingElement>();

  useEffect(() => {
    document.title = settings.siteTitle;
  }, [settings.siteTitle]);

  // The page slides up over the fixed tiles until only a band through the first row is left showing.
  const dockedNameHeight = navHeight * DOCKED_NAME_RATIO;
  const dockDistance = Math.max(1, viewport.height - navHeight);
  const covered = Math.min(scrollY, dockDistance);
  const progress = covered / dockDistance;

  // The name travels from the centre of the screen to the nav's left edge in step with the scroll.
  // Both move linearly, so the name always stays above the edge of the incoming content.
  const measured = name.height > 0;
  const dockedScale = measured ? dockedNameHeight / name.height : 1;
  const x = lerp((viewport.width - header.width) / 2, NAV_PADDING_X, progress);
  const y = lerp((viewport.height - header.height) / 2, (navHeight - dockedNameHeight) / 2, progress);
  const scale = lerp(1, dockedScale, progress);

  return (
    <div style={{ "--tiles-covered": `${covered}px` } as CSSProperties}>
      <TileBackground tiles={settings.tiles} />

      {/* Soft shadow along the bottom edge of the tiles, so the page reads as sliding under them. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-10 h-3 bg-linear-to-b from-black/45 to-transparent"
        style={{ transform: `translateY(${viewport.height - covered}px)` }}
      />

      <header
        ref={headerRef}
        className={`fixed top-0 left-0 z-20 origin-top-left text-center will-change-transform ${measured ? "" : "invisible"}`}
        style={{ transform: `translate(${x}px, ${y}px) scale(${scale})` }}
      >
        {/* The name sits on a grout-coloured plate cut to the tiles' shape, so it reads against the wall without a glow. */}
        <h1
          ref={nameRef}
          className="m-0 rounded-[3px] bg-grout px-[0.32em] pt-[0.08em] pb-[0.16em] font-secondary text-[clamp(3.25rem,10vw,7.5rem)] leading-none font-normal tracking-[-0.015em] whitespace-nowrap text-cream shadow-plate"
        >
          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="text-inherit no-underline"
          >
            {settings.name}
          </a>
        </h1>
        <p
          className="m-0 mt-2 flex justify-center"
          style={{ opacity: clamp01(1 - progress * 2.5) }}
        >
          <span className="rounded-[3px] bg-grout px-4 py-1.5 font-secondary text-[clamp(1rem,1.8vw,1.25rem)] text-cream/85 italic shadow-plate">
            {settings.tagline}
          </span>
        </p>
      </header>

      {/* Starts one screen down so the tiles fill the first view; solid grout from here on. */}
      <main className="relative z-0 min-h-screen bg-grout" style={{ marginTop: viewport.height }}>
        <About about={about} />
        {films && <Films films={films} />}
        {social && <Social social={social} />}
      </main>
    </div>
  );
}

