import { imageSrcSet, imageUrl } from "../../sanity/client";
import type { SanityImage } from "../../sanity/content";
import { NewTabLink } from "../NewTabLink";
import { PlatformMark } from "../PlatformMark";
import { platformNames, type SocialEmbed } from "./parseSocialUrl";

type PostEmbedProps = {
  embed: SocialEmbed;
  /** The link as pasted in the studio, used for the fallback link. */
  url: string;
  /** Instagram's cover photo. */
  cover?: SanityImage;
};

/** TikTok and YouTube play in each platform's own player; Instagram shows a cover that links out. */
export function PostEmbed({ embed, url, cover }: PostEmbedProps) {
  switch (embed.platform) {
    case "instagram":
      return <InstagramCover permalink={embed.permalink} cover={cover} />;
    case "tiktok":
      return (
        <VideoFrame
          src={`https://www.tiktok.com/player/v1/${embed.videoId}?description=1&music_info=1&rel=0`}
          title="TikTok video"
          vertical
          url={url}
        />
      );
    case "youtube":
      return (
        <VideoFrame
          src={`https://www.youtube-nocookie.com/embed/${embed.videoId}?rel=0`}
          title="YouTube video"
          vertical={embed.vertical}
          url={url}
        />
      );
  }
}

type VideoFrameProps = {
  src: string;
  title: string;
  vertical: boolean;
  url: string;
};

function VideoFrame({ src, title, vertical, url }: VideoFrameProps) {
  return (
    <div className={`overflow-hidden rounded-[3px] bg-veil ${vertical ? "aspect-9/16" : "aspect-video"}`}>
      <iframe
        src={src}
        title={title}
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        // YouTube refuses to play without a referrer.
        referrerPolicy="strict-origin-when-cross-origin"
        className="block size-full border-0"
      >
        <a href={url}>{title}</a>
      </iframe>
    </div>
  );
}

const COVER_ASPECT = 9 / 16;
const COVER_WIDTHS = [340, 680, 1020] as const;

/**
 * Instagram's own embed is a white card that can't be restyled, so Instagram posts show
 * their cover photo instead, and clicking it opens the post on Instagram.
 */
function InstagramCover({ permalink, cover }: { permalink: string; cover?: SanityImage }) {
  return (
    <NewTabLink href={permalink} label={`Open on ${platformNames.instagram}`} className="aspect-9/16 bg-cream/5">
      {cover && (
        <img
          src={imageUrl(cover, 680, COVER_ASPECT)}
          srcSet={imageSrcSet(cover, COVER_WIDTHS, COVER_ASPECT)}
          sizes="340px"
          alt={cover.alt}
          width={900}
          height={1600}
          // Loads up front, behind the splash tiles, so it's ready before it's scrolled to.
          fetchPriority="low"
          className="block size-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
        />
      )}
      <PlatformMark platform="instagram" />
    </NewTabLink>
  );
}
