import type { Social as SocialContent } from "../../sanity/content";
import { SectionHeading } from "../SectionHeading";
import { parseSocialUrl } from "./parseSocialUrl";
import { PostEmbed } from "./PostEmbed";

type SocialProps = {
  social: SocialContent;
};

/**
 * Zoe's social media work: TikTok and YouTube embedded, Instagram as cover photos linking out. Portrait posts
 * (Instagram, TikTok, Shorts) sit three to a row on wide screens, two on tablets, one on phones;
 * landscape videos take a whole row.
 */
export function Social({ social }: SocialProps) {
  // Links the site can't embed are skipped rather than shown broken.
  const posts = social.posts.flatMap((post) => {
    const embed = parseSocialUrl(post.url);
    return embed ? [{ ...post, embed }] : [];
  });
  if (posts.length === 0) return null;

  return (
    <section id="social" className="mx-auto max-w-5xl px-6 pb-24 md:px-12">
      <div className="border-t border-cream/15 pt-24">
        <SectionHeading className="text-cream">{social.heading}</SectionHeading>
        {social.intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream/85">{social.intro}</p>}

        <ul className="mt-12 flex flex-wrap justify-center gap-x-(--gap) gap-y-14 [--gap:--spacing(8)]">
          {posts.map(({ _key, url, cover, note, embed }) => {
            const landscape = embed.platform === "youtube" && !embed.vertical;
            return (
              <li
                key={_key}
                className={
                  landscape
                    ? "w-full max-w-[720px]"
                    : "w-full max-w-[340px] sm:w-[calc((100%-var(--gap))/2)] lg:w-[calc((100%-2*var(--gap))/3)]"
                }
              >
                <PostEmbed embed={embed} url={url} cover={cover} />
                {note && <p className="mt-4 text-lg text-cream/70 italic">{note}</p>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
