import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Tile } from "../sanity/content";
import { useTileGrid } from "../hooks/useTileGrid";
import { FlipTile } from "./FlipTile";

export type TileBackgroundProps = {
  /** Placed in order; see the tiles field in studio/schemaTypes/siteSettings.ts. */
  tiles: readonly Tile[];
  /** 0–1 darkening veil over the tiles so foreground content stays readable. */
  veil?: number;
};

/** How long the whole wall takes to fill in (ms) when its images are already to hand. */
const ENTRANCE_DURATION = 2000;
/** Never let tiles in faster than this (ms apart), however many fit the screen. */
const MIN_ENTRANCE_INTERVAL = 25;

/** A copy of the list in random order (Fisher–Yates). */
function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

type PlacedTile = {
  key: string;
  tile: Tile;
};

function layout(tiles: readonly Tile[], cols: number, rows: number): PlacedTile[] {
  const placed: PlacedTile[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      placed.push({
        key: `${row}-${col}`,
        tile: tiles[(row * 3 + col) % tiles.length],
      });
    }
  }
  return placed;
}

/**
 * Fixed tile wall. Its bottom edge is clipped by `--tiles-covered` (px, set by the page as it
 * scrolls), so the tiles never move — content just covers them until only the nav strip is left.
 * The first row overhangs the top edge so that strip is a band through the middle of it, with no grout.
 */
export const TileBackground = memo(function TileBackground({ tiles, veil = 0.1 }: TileBackgroundProps) {
  const { tileSize, gap, cols, rows, topOffset } = useTileGrid();
  const placed = layout(tiles, cols, rows);
  const entrance = useTileEntrance(cols, rows);

  const style = {
    "--tile-size": `${tileSize}px`,
    "--tile-gap": `${gap}px`,
    "--cols": cols,
    "--tile-offset": `${topOffset}px`,
  } as CSSProperties;

  return (
    <div
      className="fixed inset-0 z-10 [clip-path:inset(0_0_var(--tiles-covered,0px)_0)] select-none overflow-hidden bg-grout"
      style={style}
      aria-hidden="true"
    >
      <div className="absolute inset-x-0 top-(--tile-offset) grid justify-center gap-(--tile-gap) grid-cols-[repeat(var(--cols),var(--tile-size))] auto-rows-(--tile-size)">
        {placed.map(({ key, tile }) => (
          <FlipTile key={key} id={key} tile={tile} shown={entrance.shown.has(key)} onReady={entrance.markReady} />
        ))}
      </div>
      {/* Light darkening veil; the nameplate carries its own background, so this stays subtle. */}
      <div className="pointer-events-none absolute inset-0 bg-veil" style={{ opacity: veil }} />
    </div>
  );
});

/**
 * Lets tiles onto the wall one at a time, at a steady pace, in random order. A tile joins the
 * queue once its image has loaded, so slow or uncached images never make tiles land in clumps:
 * they just wait their turn behind the ones already loaded.
 */
function useTileEntrance(cols: number, rows: number) {
  const ready = useRef(new Set<string>());
  const [shown, setShown] = useState<ReadonlySet<string>>(() => new Set());

  // Keys match layout(); a resize adds tiles at the edges, which then come in the same way.
  const queue = useMemo(() => {
    const keys = Array.from({ length: rows * cols }, (_, i) => `${Math.floor(i / cols)}-${i % cols}`);
    return shuffled(keys);
  }, [cols, rows]);
  const done = queue.every((key) => shown.has(key));

  useEffect(() => {
    if (done) return;
    const interval = Math.max(MIN_ENTRANCE_INTERVAL, ENTRANCE_DURATION / queue.length);
    const timer = setInterval(() => {
      setShown((prev) => {
        const next = queue.find((key) => ready.current.has(key) && !prev.has(key));
        return next ? new Set(prev).add(next) : prev;
      });
    }, interval);
    return () => clearInterval(timer);
  }, [queue, done]);

  const markReady = useCallback((key: string) => {
    ready.current.add(key);
  }, []);

  return { shown, markReady };
}
