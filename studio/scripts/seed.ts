/**
 * One-off migration of the copy and images that used to be hard-coded in the site.
 * Run with `bun run seed` after `bunx sanity login`. Existing documents are left alone,
 * so re-running never overwrites edits made in the studio.
 */
import { createReadStream } from "node:fs";
import { basename, join } from "node:path";
import { randomUUID } from "node:crypto";
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2025-01-01" });
// The same files the site uses as its built-in defaults (src/content/defaults.ts).
const seedDir = join(process.cwd(), "../src/assets");

const key = () => randomUUID().replaceAll("-", "").slice(0, 12);

async function upload(file: string) {
  const asset = await client.assets.upload("image", createReadStream(join(seedDir, file)), {
    filename: basename(file),
  });
  return { _type: "reference", _ref: asset._id };
}

async function image(file: string, alt: string) {
  return { _type: "accessibleImage", asset: await upload(file), alt };
}

const paragraph = (text: string) => ({
  _type: "block",
  _key: key(),
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: key(), text, marks: [] }],
});

// Order matters: see the tiles field description in schemaTypes/siteSettings.ts.
const tiles = [
  { file: "tiles/magenta-tulip.jpeg", alt: "Magenta tulip relief tile", zoom: 1.02 },
  { file: "tiles/green-dragonfly.jpeg", alt: "Green dragonfly relief tile", zoom: 1.06 },
  { file: "tiles/rose-lily.jpeg", alt: "Rose lily relief tile", zoom: 1.03 },
  { file: "tiles/sage-lily-of-the-valley.jpeg", alt: "Sage lily-of-the-valley relief tile", zoom: 1.03 },
  { file: "tiles/rose-quatrefoil.png", alt: "Rose quatrefoil relief tile", zoom: 1.03 },
  { file: "tiles/olive-celtic-cat.jpeg", alt: "Olive Celtic cat relief tile", zoom: 1.03 },
  { file: "tiles/celadon-quatrefoil.jpeg", alt: "Celadon quatrefoil relief tile", zoom: 1.12 },
];

// Placeholder copy: replace with Zoe's real bio in the studio.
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

console.log(`Seeding ${client.config().projectId}/${client.config().dataset}…`);

await client
  .transaction()
  .createIfNotExists({
    _id: "siteSettings",
    _type: "siteSettings",
    siteTitle: "Zoe Miller Film",
    name: "Zoe Miller",
    tagline: "Film",
    tiles: await Promise.all(
      tiles.map(async (t) => ({ _type: "tile", _key: key(), zoom: t.zoom, image: await image(t.file, t.alt) })),
    ),
  })
  .createIfNotExists({
    _id: "about",
    _type: "about",
    heading: "About",
    portrait: await image(
      "headshot.jpeg",
      "Zoe Miller smiling in a red paisley dress under the oak trees of a park",
    ),
    bio: bio.map(paragraph),
  })
  // Starts empty: films are added in the studio.
  .createIfNotExists({
    _id: "films",
    _type: "films",
    heading: "Films",
    films: [],
  })
  .createIfNotExists({
    _id: "casting",
    _type: "casting",
    heading: "Casting",
    role: "Casting Director",
    description:
      "Coordinated auditions, self-tapes, and callbacks with talent. Collaborated closely with directors and producers on final talent selections.",
    credits: castingCredits.map((credit) => ({ _type: "castingCredit", _key: key(), ...credit })),
  })
  // Starts empty: posts are added in the studio.
  .createIfNotExists({
    _id: "social",
    _type: "social",
    heading: "Social",
    posts: [],
  })
  .commit();

console.log("Done. Documents that already existed were left unchanged.");
