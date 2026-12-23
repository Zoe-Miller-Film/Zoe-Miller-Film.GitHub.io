import { defineField, defineType } from "sanity";

/**
 * Link shapes the website knows how to embed, by platform.
 * Keep in step with parseSocialUrl in src/components/social/parseSocialUrl.ts.
 */
const SUPPORTED_LINKS: Record<string, RegExp> = {
  Instagram: /^https?:\/\/(www\.)?instagram\.com\/([\w.]+\/)?(p|reels?|tv)\/[\w-]+/,
  TikTok: /^https?:\/\/(www\.|m\.)?tiktok\.com\/@[\w.-]+\/video\/\d+/,
  YouTube:
    /^https?:\/\/((www\.|m\.)?youtube\.com\/(watch\?(.*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)[\w-]{11}(?![\w-])/,
};

const platformOf = (url: string | undefined) =>
  url ? Object.keys(SUPPORTED_LINKS).find((platform) => SUPPORTED_LINKS[platform].test(url)) : undefined;

/** One social media post: TikTok and YouTube are embedded, Instagram shows a cover photo that links to the post. */
export const socialPost = defineType({
  name: "socialPost",
  title: "Post",
  type: "object",
  fields: [
    defineField({
      name: "url",
      title: "Link to the post",
      type: "url",
      description:
        "Open the post in a web browser and copy the address bar. Works with public Instagram posts and reels, TikTok videos and YouTube videos or Shorts.",
      validation: (rule) =>
        rule
          .required()
          .uri({ scheme: ["https", "http"] })
          .custom((url) => {
            if (!url || platformOf(url)) return true;
            if (/vm\.tiktok\.com|vt\.tiktok\.com|tiktok\.com\/t\//.test(url)) {
              return "That's a TikTok share link. Open it in a browser and copy the full address, which looks like tiktok.com/@account/video/1234….";
            }
            return "This isn't a link the site can embed. Use the address of a single Instagram post or reel, TikTok video, or YouTube video.";
          }),
    }),
    defineField({
      name: "cover",
      title: "Cover photo",
      type: "image",
      description:
        "Instagram posts show this photo on the site, and clicking it opens the post on Instagram. Shown tall (9:16): set the hotspot to keep the subject in view.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          description: "Describe the photo for people who can't see it.",
          validation: (rule) => rule.required(),
        }),
      ],
      // Only Instagram uses a cover: TikTok and YouTube play right on the page.
      hidden: ({ parent }) => platformOf(parent?.url) !== "Instagram",
      validation: (rule) =>
        rule.custom((cover: { asset?: unknown } | undefined, context) => {
          const url = (context.parent as { url?: string } | undefined)?.url;
          return platformOf(url) === "Instagram" && !cover?.asset ? "Instagram posts need a cover photo." : true;
        }),
    }),
    defineField({
      name: "note",
      type: "string",
      description: "Optional line under the post, e.g. “Shot and edited for Boston Ceramics Week”.",
      validation: (rule) => rule.max(120),
    }),
  ],
  preview: {
    select: { url: "url", note: "note", media: "cover" },
    prepare: ({ url, note, media }: { url?: string; note?: string; media?: unknown }) => ({
      title: note || url || "New post",
      subtitle: platformOf(url) ?? "Unsupported link",
      media,
    }),
  },
});
