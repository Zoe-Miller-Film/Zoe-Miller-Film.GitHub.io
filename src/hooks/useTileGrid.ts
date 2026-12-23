import { useViewportSize } from "./useViewportSize";

/** Smallest / largest tile edge in px; scales with viewport width between them. */
const MIN_TILE_SIZE = 150;
const MAX_TILE_SIZE = 260;
/** Grout line width in px. */
const TILE_GAP = 8;
/** How much of a tile's height the docked nav shows (a band through its middle, no grout). */
const NAV_TILE_FRACTION = 0.3;

export type TileGrid = {
  tileSize: number;
  gap: number;
  cols: number;
  rows: number;
  /** Height of the tile strip left once the page has scrolled up to it. */
  navHeight: number;
  /** Where the first tile row starts (negative: it overhangs the top so the nav band is centred on it). */
  topOffset: number;
};

/** Tile wall dimensions for the current viewport, shared by the wall and the nav that docks onto it. */
export function useTileGrid(): TileGrid {
  const { width, height } = useViewportSize();

  const tileSize = Math.round(Math.min(MAX_TILE_SIZE, Math.max(MIN_TILE_SIZE, width * 0.19)));
  const pitch = tileSize + TILE_GAP;
  const navHeight = Math.round(tileSize * NAV_TILE_FRACTION);
  const topOffset = Math.round((navHeight - tileSize) / 2);

  return {
    tileSize,
    gap: TILE_GAP,
    // One extra row/column so the grid always bleeds past the edges.
    cols: Math.ceil(width / pitch) + 1,
    rows: Math.ceil((height - topOffset) / pitch) + 1,
    navHeight,
    topOffset,
  };
}
