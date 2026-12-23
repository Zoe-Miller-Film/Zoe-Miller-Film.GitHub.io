/**
 * Works out which platform a post link belongs to and what its embed needs.
 * Keep the accepted link shapes in step with SUPPORTED_LINKS in studio/schemaTypes/socialPost.ts.
 */

export type SocialEmbed =
  | { platform: "instagram"; permalink: string }
  | { platform: "tiktok"; videoId: string }
  | { platform: "youtube"; videoId: string; vertical: boolean };

export type Platform = SocialEmbed["platform"];

export const platformNames: Record<Platform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
};

const YOUTUBE_ID = /^[\w-]{11}$/;

/** The embed for a post's link, or undefined if it isn't a link the site can embed. */
export function parseSocialUrl(link: string): SocialEmbed | undefined {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return undefined;
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  const path = url.pathname;

  if (host === "instagram.com") {
    // instagram.com/p/CODE, /reel/CODE, /tv/CODE, optionally after the account name.
    const match = path.match(/^\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/);
    if (!match) return undefined;
    const kind = match[1] === "reels" ? "reel" : match[1];
    return { platform: "instagram", permalink: `https://www.instagram.com/${kind}/${match[2]}/` };
  }

  if (host === "tiktok.com") {
    // tiktok.com/@account/video/ID. Short share links (vm.tiktok.com) can't be resolved in the browser.
    const match = path.match(/^\/@[\w.-]+\/video\/(\d+)/);
    return match ? { platform: "tiktok", videoId: match[1] } : undefined;
  }

  if (host === "youtube.com" || host === "youtu.be") {
    const shorts = path.match(/^\/shorts\/([\w-]+)/);
    const id =
      host === "youtu.be"
        ? path.slice(1)
        : (shorts?.[1] ?? path.match(/^\/(?:live|embed)\/([\w-]+)/)?.[1] ?? url.searchParams.get("v"));
    return id && YOUTUBE_ID.test(id) ? { platform: "youtube", videoId: id, vertical: Boolean(shorts) } : undefined;
  }

  return undefined;
}
