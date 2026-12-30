import { useState } from "react";
import type { Tile } from "../../sanity/content";
import { Ornament } from "../Ornament";

const ROW_LENGTH = 3;

/**
 * Tiles that are the same design in different glazes, so they never share a row. Each group lists
 * Sanity asset ids (they come from the picture itself, so they survive renaming and reordering) and
 * the keys of the built-in tiles in src/content/defaults.ts.
 */
const SAME_DESIGN: readonly (readonly string[])[] = [
  [
    // Four-petalled flower: rose, then celadon.
    "image-24ebe91b20d5b3ea8b6aaaf32bca82a3377de828-634x612-png",
    "image-45dc0cb87635d2cca33c4857c29b45fc9cace944-600x600-jpg",
    "rose-quatrefoil",
    "celadon-quatrefoil",
  ],
];

/** The same for every glaze of a design. */
function designOf({ _key, image }: Tile): string {
  const id = "src" in image ? _key : image.asset._ref;
  return SAME_DESIGN.find((group) => group.includes(id))?.[0] ?? id;
}

/** That many tiles in random order, each a different design. */
function pickRandom(tiles: readonly Tile[], count: number): Tile[] {
  let pool = [...tiles];
  const picked: Tile[] = [];
  while (picked.length < count && pool.length > 0) {
    const next = pool[Math.floor(Math.random() * pool.length)];
    picked.push(next);
    pool = pool.filter((tile) => designOf(tile) !== designOf(next));
  }
  return picked;
}

type TileRowProps = {
  tiles: readonly Tile[];
  className?: string;
};

/** Three tiles of different designs in a line, picked afresh each time the page loads. */
export function TileRow({ tiles, className = "" }: TileRowProps) {
  // Kept in state so they don't reshuffle on re-render.
  const [picked] = useState(() => pickRandom(tiles, ROW_LENGTH));

  return (
    <div aria-hidden="true" className={`grid-cols-3 gap-2 ${className}`}>
      {picked.map((tile, i) => (
        <Ornament key={i} tile={tile} className="aspect-square" />
      ))}
    </div>
  );
}
