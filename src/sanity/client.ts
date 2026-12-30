import { createImageUrlBuilder } from "@sanity/image-url";
import type { SiteImage } from "./content";

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID;
const dataset = import.meta.env.VITE_SANITY_DATASET;
// `||` not `??`: an unset CI variable arrives as an empty string.
const apiVersion = import.meta.env.VITE_SANITY_API_VERSION || "2025-01-01";

/**
 * Sanity is opt-in: unless VITE_USE_SANITY is "true" (and a project and dataset are set),
 * the site renders its built-in defaults from src/content/defaults.ts and never calls Sanity.
 */
export const sanityEnabled = import.meta.env.VITE_USE_SANITY === "true" && Boolean(projectId && dataset);

/**
 * Runs a GROQ query against Sanity's CDN from the browser, so edits go live without a rebuild.
 * Only published documents are returned. The dataset must be public: never send a token from here.
 * Plain fetch rather than @sanity/client, which would add ~120 kB for features a read-only site doesn't use.
 */
export async function query<T>(groq: string): Promise<T> {
  const url = new URL(`https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}`);
  url.searchParams.set("query", groq);
  url.searchParams.set("perspective", "published");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Sanity query failed: ${response.status} ${await response.text()}`);
  }
  const { result } = (await response.json()) as { result: T };
  return result;
}

const builder = createImageUrlBuilder({ projectId: projectId ?? "", dataset: dataset ?? "" });

/**
 * URL for an image at the given width. For Sanity images this honours the studio's crop and
 * hotspot and, given an aspect ratio (width / height), crops to it around the hotspot.
 * Bundled images are served as-is; CSS handles their sizing.
 */
export function imageUrl(image: SiteImage, width: number, aspect?: number): string {
  if ("src" in image) return image.src;
  const url = builder.image(image).width(width).auto("format");
  return aspect ? url.height(Math.round(width / aspect)).fit("crop").url() : url.url();
}

/** `srcset` covering the given widths, for responsive `<img>`s. Bundled images have just the one size. */
export function imageSrcSet(image: SiteImage, widths: readonly number[], aspect?: number): string | undefined {
  if ("src" in image) return undefined;
  return widths.map((w) => `${imageUrl(image, w, aspect)} ${w}w`).join(", ");
}

/** Intrinsic size after any studio crop, so `<img>` reserves the right aspect ratio. */
export function croppedSize(image: SiteImage): { width: number; height: number } {
  const { dimensions } = image;
  const crop = "src" in image ? undefined : image.crop;
  return {
    width: Math.round(dimensions.width * (1 - (crop?.left ?? 0) - (crop?.right ?? 0))),
    height: Math.round(dimensions.height * (1 - (crop?.top ?? 0) - (crop?.bottom ?? 0))),
  };
}
