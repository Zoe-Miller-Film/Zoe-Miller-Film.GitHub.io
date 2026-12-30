import { memo, type CSSProperties } from "react";
import { imageUrl } from "../sanity/client";
import type { Tile } from "../sanity/content";

type FlipTileProps = {
  id: string;
  tile: Tile;
  /** Set by the wall when it's this tile's turn to settle in; hidden until then. */
  shown: boolean;
  /** Tells the wall this tile's image has loaded, so it can join the entrance queue. */
  onReady: (id: string) => void;
};

/** Tiles render at most 260px wide; this covers 2x screens. */
const TILE_IMAGE_WIDTH = 560;

/** A tile that settles onto the wall when its turn comes. */
export const FlipTile = memo(function FlipTile({ id, tile, shown, onReady }: FlipTileProps) {
  const animation = shown ? "motion-safe:animate-tile-in" : "opacity-0";

  return (
    <div
      className={`overflow-hidden rounded-[3px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08),0_1px_2px_rgb(0_0_0/0.35)] ${animation}`}
    >
      <img
        // A cached image can finish before React attaches onLoad, so check on mount too.
        ref={(img) => {
          if (img?.complete && img.naturalWidth > 0) onReady(id);
        }}
        src={imageUrl(tile.image, TILE_IMAGE_WIDTH)}
        onLoad={() => onReady(id)}
        alt=""
        draggable={false}
        className="block size-full scale-(--crop) object-cover"
        style={{ "--crop": tile.zoom } as CSSProperties}
      />
    </div>
  );
});
