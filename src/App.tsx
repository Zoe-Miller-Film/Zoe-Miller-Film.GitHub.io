import { use, useEffect, type CSSProperties } from "react";
import { Contact } from "./components/contact/Contact";
import { PageContent } from "./components/PageContent";
import { SectionNav } from "./components/SectionNav";
import { TileBackground } from "./components/TileBackground";
import { useElementSize } from "./hooks/useElementSize";
import { useScrollY } from "./hooks/useScrollY";
import { useTileGrid } from "./hooks/useTileGrid";
import { useViewportSize } from "./hooks/useViewportSize";
import { siteContent } from "./sanity/content";

/** Rendered height of the name once docked, as a fraction of the nav's height. */
const DOCKED_NAME_RATIO = 0.6;
const NAV_PADDING_X = 24;
/** Below this width the docked name is smaller and nearer the edge, to leave room for the section links. */
const NARROW_WIDTH = 480;
const NARROW_DOCKED_NAME_RATIO = 0.5;
const NARROW_NAV_PADDING_X = 12;

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function App() {
  const content = use(siteContent);
  const { settings } = content;
  const viewport = useViewportSize();
  const { navHeight } = useTileGrid();
  const [headerRef, header] = useElementSize<HTMLElement>();
  const [nameRef, name] = useElementSize<HTMLHeadingElement>();

  useEffect(() => {
    document.title = settings.siteTitle;
  }, [settings.siteTitle]);

  // The page slides up over the fixed tiles until only a band through the first row is left showing.
  const narrow = viewport.width < NARROW_WIDTH;
  const dockedNameHeight = navHeight * (narrow ? NARROW_DOCKED_NAME_RATIO : DOCKED_NAME_RATIO);
  const dockDistance = Math.max(1, viewport.height - navHeight);
  const covered = useScrollY(dockDistance);
  const progress = covered / dockDistance;
  // Allows a pixel of slack: following a #section link can land a fraction short.
  const docked = covered >= dockDistance - 1;

  // The name travels from the centre of the screen to the nav's left edge in step with the scroll.
  // Both move linearly, so the name always stays above the edge of the incoming content.
  const measured = name.height > 0;
  const dockedScale = measured ? dockedNameHeight / name.height : 1;
  const x = lerp((viewport.width - header.width) / 2, narrow ? NARROW_NAV_PADDING_X : NAV_PADDING_X, progress);
  const y = lerp((viewport.height - header.height) / 2, (navHeight - dockedNameHeight) / 2, progress);
  const scale = lerp(1, dockedScale, progress);

  return (
    <div style={{ "--tiles-covered": `${covered}px`, "--nav-height": `${navHeight}px` } as CSSProperties}>
      <TileBackground tiles={settings.tiles} />

      {/* Grout shading along the left of the docked tile band keeps the name legible.
          Waits for the dock: any earlier and its bottom edge shows against the tiles still below it. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-15 w-[min(70vw,30rem)] bg-linear-to-r from-grout via-grout/70 to-transparent transition-opacity duration-300 ${
          docked ? "" : "opacity-0"
        }`}
        style={{ height: navHeight }}
      />

      <header
        ref={headerRef}
        className={`fixed top-0 left-0 z-20 origin-top-left text-center will-change-transform ${measured ? "" : "invisible"}`}
        style={{ transform: `translate(${x}px, ${y}px) scale(${scale})` }}
      >
        {/* A feathered patch of blurred, darkened wall: legibility without a visible shape. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-[35%] -inset-y-[90%] -z-10 bg-veil/40 backdrop-blur-[6px] mask-[radial-gradient(closest-side,black_15%,transparent)]"
          // Hidden outright once faded: an invisible blur still costs a repaint per frame.
          style={{ opacity: clamp01(1 - progress * 1.6), visibility: progress * 1.6 < 1 ? undefined : "hidden" }}
        />
        <h1
          ref={nameRef}
          className="m-0 font-primary text-[min(17vw,clamp(5rem,12vw,10rem))] leading-none font-bold tracking-[-0.01em] whitespace-nowrap uppercase text-cream text-shadow-[0_1px_2px_rgb(0_0_0/0.55)]"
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
        {/* Wraps at the name's width: a wider header would throw off where the name docks. */}
        <p
          className="m-0 mt-3 w-0 min-w-full text-balance font-secondary text-[min(5.6vw,clamp(1.625rem,2.8vw,2.5rem))] leading-tight font-medium text-cream italic text-shadow-[0_1px_3px_rgb(0_0_0/0.8)]"
          style={{ opacity: clamp01(1 - progress * 2.5) }}
        >
          {settings.tagline}
        </p>
      </header>

      {/* Waits until the name has docked, so the two never cross. */}
      <SectionNav content={content} height={navHeight} visible={docked} />

      {/* Starts one screen down so the tiles fill the first view; solid grout from here on. */}
      <main
        className="relative z-0 min-h-screen overflow-x-clip bg-grout [&_[id]]:scroll-mt-(--nav-height)"
        style={{ marginTop: viewport.height }}
      >
        <PageContent content={content} />
      </main>
      {content.contact && <Contact contact={content.contact} />}
    </div>
  );
}

