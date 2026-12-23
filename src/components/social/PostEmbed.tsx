import { useEffect, useRef } from "react";
import { imageSrcSet, imageUrl } from "../../sanity/client";
import type { SanityImage } from "../../sanity/content";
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
  const linkRef = useFollowPointer<HTMLAnchorElement>();

  return (
    <a
      ref={linkRef}
      href={permalink}
      target="_blank"
      rel="noreferrer"
      // The badge stands in for the cursor on devices that have one.
      className="group relative block aspect-9/16 overflow-hidden rounded-[3px] bg-cream/5 outline-offset-4 outline-cream focus-visible:outline-2 can-hover:cursor-none"
    >
      {cover && (
        <img
          src={imageUrl(cover, 680, COVER_ASPECT)}
          srcSet={imageSrcSet(cover, COVER_WIDTHS, COVER_ASPECT)}
          sizes="340px"
          alt={cover.alt}
          width={900}
          height={1600}
          loading="lazy"
          className="block size-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
        />
      )}
      <span className="sr-only">Open on {platformNames.instagram} (new tab)</span>
      <InstagramMark />
      <NewTabBadge />
    </a>
  );
}

/** Instagram's glyph in the top-left corner, so the cover reads as an Instagram post at a glance. */
function InstagramMark() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-3 left-3 grid size-9 place-items-center rounded-full bg-veil/55 text-cream backdrop-blur-sm"
    >
      <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.25" cy="6.75" r="1.25" className="fill-current stroke-none" />
      </svg>
    </span>
  );
}

/**
 * Follows the cursor while it's over the cover, centred on it. Touch screens can't hover, so
 * there it sits in the top-right corner the whole time; keyboard focus shows it in the middle.
 */
function NewTabBadge() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-cream text-grout shadow-[0_2px_12px_rgb(0_0_0/0.35)] transition-[opacity,scale] duration-300 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 group-active:scale-90 can-hover:top-[var(--pointer-y,50%)] can-hover:right-auto can-hover:left-[var(--pointer-x,50%)] can-hover:-mt-5.5 can-hover:-ml-5.5 can-hover:scale-50 can-hover:opacity-0"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
      >
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
    </span>
  );
}

/** How far the badge closes the gap to the cursor each frame: lower trails further behind. */
const FOLLOW_EASE = 0.25;

/**
 * Keeps --pointer-x and --pointer-y on the element at the mouse position within it, easing
 * towards the cursor so whatever uses them trails it slightly. Ignores touch and pen, and snaps
 * straight to the cursor for people who ask for reduced motion.
 */
function useFollowPointer<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const area = ref.current;
    if (!area) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;

    const apply = () => {
      area.style.setProperty("--pointer-x", `${current.x}px`);
      area.style.setProperty("--pointer-y", `${current.y}px`);
    };
    const aim = (event: PointerEvent) => {
      const bounds = area.getBoundingClientRect();
      target.x = event.clientX - bounds.left;
      target.y = event.clientY - bounds.top;
    };
    const tick = () => {
      const ease = reducedMotion.matches ? 1 : FOLLOW_EASE;
      current.x += (target.x - current.x) * ease;
      current.y += (target.y - current.y) * ease;
      apply();
      const settled = Math.abs(target.x - current.x) < 0.1 && Math.abs(target.y - current.y) < 0.1;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    // Appears right under the cursor rather than gliding in from wherever it was last.
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      aim(event);
      Object.assign(current, target);
      apply();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      aim(event);
      frame ||= requestAnimationFrame(tick);
    };

    area.addEventListener("pointerenter", onEnter);
    area.addEventListener("pointermove", onMove);
    return () => {
      area.removeEventListener("pointerenter", onEnter);
      area.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
