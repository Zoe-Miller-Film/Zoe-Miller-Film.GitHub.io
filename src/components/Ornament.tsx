import { imageUrl } from "../sanity/client";
import type { Tile } from "../sanity/content";

/** Same width the splash wall asks for, so these come from the browser's cache. */
const TILE_IMAGE_WIDTH = 560;

/** Tile at any position in an endless run. */
export const tileAt = (tiles: readonly Tile[], i: number) => tiles[i % tiles.length];

type OrnamentProps = {
  tile: Tile;
  className?: string;
};

/** A purely decorative tile that fills whatever box it's given. */
export function Ornament({ tile, className = "" }: OrnamentProps) {
  return (
    <div aria-hidden="true" className={`overflow-hidden rounded-[3px] shadow-plate ${className}`}>
      <img
        src={imageUrl(tile.image, TILE_IMAGE_WIDTH)}
        alt=""
        draggable={false}
        className="block size-full object-cover"
        style={{ transform: `scale(${tile.zoom})` }}
      />
    </div>
  );
}

/** An oversized tile that turns as it passes. */
export function SwivelTile({ tile, className }: { tile: Tile; className: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute ${className}`}>
      <Ornament
        tile={tile}
        className="aspect-square w-full rotate-12 scrolly:rotate-0 scrolly:animate-swivel scrolly:[animation-timeline:view()]"
      />
    </div>
  );
}

const FRIEZE_LENGTH = 28;

/** A full-width row of tiles that slides sideways as the page scrolls. */
export function Frieze({ tiles }: { tiles: readonly Tile[] }) {
  return (
    <div aria-hidden="true" className="overflow-x-clip bg-grout py-2 [view-timeline:--frieze]">
      <div className="flex w-max gap-2 scrolly:animate-drift-left scrolly:[animation-timeline:--frieze]">
        {Array.from({ length: FRIEZE_LENGTH }, (_, i) => (
          <Ornament key={i} tile={tileAt(tiles, i)} className="size-[clamp(4.5rem,11vw,10rem)] shrink-0" />
        ))}
      </div>
    </div>
  );
}
