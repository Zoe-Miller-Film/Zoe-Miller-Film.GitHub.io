import type { PortableTextBlock } from "@portabletext/react";
import type { SanityImageObject } from "@sanity/image-url";
import { defaultContent } from "../content/defaults";
import { query, sanityEnabled } from "./client";

// Mirrors studio/schemaTypes. Only published documents are read, and the studio won't
// publish one that fails validation, so fields marked required there are always present.

export type SanityImage = SanityImageObject & {
  alt: string;
  dimensions: { width: number; height: number };
};

/** An image bundled with the site, used by the built-in defaults. */
export type LocalImage = {
  src: string;
  alt: string;
  dimensions: { width: number; height: number };
};

export type SiteImage = SanityImage | LocalImage;

export type Tile = {
  _key: string;
  image: SiteImage;
  /** Zoom applied to crop scan borders / white margins off the photo. */
  zoom: number;
};

export type SiteSettings = {
  siteTitle: string;
  name: string;
  tagline: string;
  tiles: Tile[];
};

export type About = {
  heading: string;
  portrait: SiteImage;
  bio: PortableTextBlock[];
};

export type Award = {
  _key: string;
  name: string;
  festival?: string;
};

export type Film = {
  _id: string;
  title: string;
  role: string;
  description?: string;
  /** Where to watch the film. Clicking the still opens it. */
  url?: string;
  still: SiteImage;
  awards: Award[];
};

export type Films = {
  heading: string;
  films: Film[];
};

export type CastingCredit = {
  _key: string;
  title: string;
  /** The kind of project, e.g. "Thesis Short". */
  format?: string;
  note?: string;
  /** Where to watch or read about the project. Clicking the title opens it. */
  url?: string;
};

export type Casting = {
  heading: string;
  role: string;
  description?: string;
  credits: CastingCredit[];
};

export type SocialPost = {
  _key: string;
  /** Link to a public Instagram post or reel, TikTok video or YouTube video. */
  url: string;
  /** Instagram only: the photo shown on the site, linking to the post. Required in the studio for Instagram links. */
  cover?: SanityImage;
  note?: string;
};

export type Social = {
  heading: string;
  intro?: string;
  posts: SocialPost[];
};

export type Contact = {
  heading: string;
  intro?: string;
  email: string;
  /** Links to Zoe's profiles. Each one's icon is left out if it's empty. */
  linkedin?: string;
  imdb?: string;
  instagram?: string;
};

export type SiteContent = {
  settings: SiteSettings;
  about: About;
  /** Absent until the Films section is published, so the site still loads without it. */
  films?: Films;
  /** Absent until the Casting section is published. */
  casting?: Casting;
  /** Absent until the Social section is published. */
  social?: Social;
  /** The footer. Absent until the Contact section is published. */
  contact?: Contact;
};

const image = `{ asset, crop, hotspot, alt, "dimensions": asset->metadata.dimensions{ width, height } }`;

const contentQuery = /* groq */ `{
  "settings": *[_id == "siteSettings"][0]{
    siteTitle, name, tagline,
    "tiles": tiles[defined(image.asset)]{ _key, zoom, image ${image} }
  },
  "about": *[_id == "about"][0]{ heading, bio, portrait ${image} },
  "films": *[_id == "films"][0]{
    heading,
    "films": coalesce(films[]->{ _id, title, role, description, url, "awards": coalesce(awards, []), still ${image} }, [])
  },
  "casting": *[_id == "casting"][0]{
    heading, role, description,
    "credits": coalesce(credits[]{ _key, title, format, note, url }, [])
  },
  "social": *[_id == "social"][0]{ heading, intro, "posts": coalesce(posts[defined(url)]{ _key, url, note, defined(cover.asset) => { "cover": cover ${image} } }, []) },
  "contact": *[_id == "contact"][0]{ heading, intro, email, linkedin, imdb, instagram }
}`;

async function fetchContent(): Promise<SiteContent> {
  const content = await query<Partial<SiteContent>>(contentQuery);
  if (!content.settings || !content.about) {
    throw new Error("Site settings and About must both be published in the studio.");
  }
  if (content.films) {
    // A reference to a film that was later unpublished resolves to null.
    content.films.films = content.films.films.filter(Boolean);
  }
  return content as SiteContent;
}

/**
 * Fetched once on load, or the built-in defaults when Sanity isn't configured.
 * Read it with React's `use()` under a Suspense boundary.
 */
export const siteContent: Promise<SiteContent> = sanityEnabled ? fetchContent() : Promise.resolve(defaultContent);
