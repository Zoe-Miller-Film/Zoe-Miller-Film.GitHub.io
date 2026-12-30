import magenta from "../../assets/flowers/flower-magenta.png";
import purple from "../../assets/flowers/flower-purple.png";
import whiteBlue from "../../assets/flowers/flower-white-blue.png";

type Bloom = {
  /** A cutout about 350px across, so avoid showing it much bigger than that. */
  src: string;
  /** Centre (from the top left) and size, all as a percentage of the posy's width. */
  x: number;
  y: number;
  size: number;
};

/** Back to front. */
const BLOOMS: readonly Bloom[] = [
  { src: whiteBlue, x: 32, y: 31, size: 62 },
  { src: magenta, x: 75, y: 40, size: 50 },
  { src: purple, x: 50, y: 64, size: 34 },
];

/** A decorative trio of passionflowers: one large, one medium, one small. They turn as they pass, like the tile in About. */
export function Posy({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`@container ${className}`}>
      <div className="relative aspect-[100/80]">
        {BLOOMS.map(({ src, x, y, size }) => (
          <img
            key={src}
            src={src}
            alt=""
            draggable={false}
            className="absolute aspect-square object-contain drop-shadow-[0_3px_5px_rgb(0_0_0/0.25)] select-none scrolly:animate-swivel scrolly:[animation-timeline:view()]"
            style={{
              left: `${x - size / 2}cqw`,
              top: `${y - size / 2}cqw`,
              width: `${size}cqw`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
