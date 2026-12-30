import type { PortableTextBlock } from "@portabletext/react";
import headshot from "../assets/headshot.jpeg";
import celadonQuatrefoil from "../assets/tiles/celadon-quatrefoil.jpeg";
import greenDragonfly from "../assets/tiles/green-dragonfly.jpeg";
import magentaTulip from "../assets/tiles/magenta-tulip.jpeg";
import oliveCelticCat from "../assets/tiles/olive-celtic-cat.jpeg";
import roseLily from "../assets/tiles/rose-lily.jpeg";
import roseQuatrefoil from "../assets/tiles/rose-quatrefoil.png";
import sageLilyOfTheValley from "../assets/tiles/sage-lily-of-the-valley.jpeg";
import type { SiteContent, Tile } from "../sanity/content";

/**
 * Content the site renders when Sanity isn't configured (no VITE_SANITY_PROJECT_ID).
 * Keep in step with studio/scripts/seed.ts, which loads the same content into Sanity.
 */

const tile = (key: string, src: string, alt: string, size: number, zoom: number): Tile => ({
  _key: key,
  image: { src, alt, dimensions: { width: size, height: size } },
  zoom,
});

const paragraph = (text: string, i: number): PortableTextBlock => ({
  _type: "block",
  _key: `bio-${i}`,
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: `bio-${i}-text`, text, marks: [] }],
});

// Placeholder copy: replace with Zoe's real bio.
const bio = [
  "Zoe Miller is a filmmaker drawn to small, handmade stories: the textures of everyday places and the people who keep them going.",
  "Her work moves between documentary and narrative, with an eye for craft, colour and the quiet details most cameras pass by. She likes to shoot close to her subjects, letting scenes unfold in their own time rather than chasing them.",
  "Whether she is following a ceramicist through a week at the kiln or staging a short fiction in a single afternoon, she approaches each project the same way: listen first, then find the frame.",
  "Outside of filmmaking she can usually be found in a park with a camera, collecting textures, faces and light for the next story.",
  "She is currently developing her next short and is open to collaborations.",
];

const castingCredits = [
  { title: "Dusty the Cowboy Variety Hour", format: "Feature" },
  { title: "Frick", format: "Proof of Concept", note: "Directed by & Starring Patrick Keheler" },
  { title: "Lucky Penny", format: "Thesis Short" },
  { title: "Jigsawdio", format: "Advertisement" },
  { title: "Dog Breath", format: "Thesis Short" },
  { title: "Chic ‘N’ Stu", format: "Music Video" },
  { title: "Happy Days are Here Again", format: "Thesis Short" },
  { title: "Happy Campers", format: "Short" },
  { title: "Have We Fallen", format: "Short" },
  { title: "Noah Has a Sister", format: "Short" },
  { title: "Don’t Look Back in Anger", format: "Music Video" },
];

export const defaultContent: SiteContent = {
  settings: {
    siteTitle: "Zoe Miller Film",
    name: "Zoe Miller",
    tagline: "Film",
    // Order matters: see the tiles field description in studio/schemaTypes/siteSettings.ts.
    tiles: [
      tile("magenta-tulip", magentaTulip, "Magenta tulip relief tile", 736, 1.02),
      tile("green-dragonfly", greenDragonfly, "Green dragonfly relief tile", 736, 1.06),
      tile("rose-lily", roseLily, "Rose lily relief tile", 461, 1.03),
      tile("sage-lily-of-the-valley", sageLilyOfTheValley, "Sage lily-of-the-valley relief tile", 248, 1.03),
      tile("rose-quatrefoil", roseQuatrefoil, "Rose quatrefoil relief tile", 634, 1.03),
      tile("olive-celtic-cat", oliveCelticCat, "Olive Celtic cat relief tile", 300, 1.03),
      tile("celadon-quatrefoil", celadonQuatrefoil, "Celadon quatrefoil relief tile", 600, 1.12),
    ],
  },
  about: {
    heading: "About",
    portrait: {
      src: headshot,
      alt: "Zoe Miller smiling in a red paisley dress under the oak trees of a park",
      dimensions: { width: 1440, height: 1796 },
    },
    bio: bio.map(paragraph),
  },
  casting: {
    heading: "Casting",
    role: "Casting Director",
    description:
      "Coordinated auditions, self-tapes, and callbacks with talent. Collaborated closely with directors and producers on final talent selections.",
    credits: castingCredits.map((credit, i) => ({ _key: `credit-${i}`, ...credit })),
  },
  // No films, social posts or contact details yet: those sections stay hidden until there are some.
};
