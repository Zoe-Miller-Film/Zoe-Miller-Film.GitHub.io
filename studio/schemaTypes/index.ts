import { about } from "./about";
import { accessibleImage } from "./accessibleImage";
import { film } from "./film";
import { films } from "./films";
import { siteSettings } from "./siteSettings";
import { social } from "./social";
import { socialPost } from "./socialPost";
import { tile } from "./tile";

export const schemaTypes = [siteSettings, about, films, social, film, socialPost, tile, accessibleImage];

/** Documents that exist exactly once, under a fixed ID the website queries by. */
export const singletonTypes = new Set<string>([siteSettings.name, about.name, films.name, social.name]);
