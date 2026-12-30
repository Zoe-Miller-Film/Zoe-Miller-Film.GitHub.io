import type { Social as SocialContent, SocialPost } from "../../sanity/content";
import { Posy } from "../flowers/Posy";
import { SectionHeading } from "../SectionHeading";
import { Carousel } from "./Carousel";
import { parseSocialUrl, type SocialEmbed } from "./parseSocialUrl";
import { PostEmbed } from "./PostEmbed";

type SocialProps = {
  social: SocialContent;
};

/** Vertical posts share a carousel beside the heading, three in view at a time. Landscape videos sit side by side below. */
export function Social({ social }: SocialProps) {
  const posts = embeddablePosts(social);
  if (posts.length === 0) return null;
  const vertical = posts.filter((post) => !isLandscape(post.embed));
  const landscape = posts.filter((post) => isLandscape(post.embed));

  return (
    <section id="social" className="relative bg-bisque px-6 pt-16 pb-24 text-grout md:px-12">
      {/* Wide screens put the carousel beside the heading, which is sized to leave room for it (Casting's matches). */}
      <div
        className={vertical.length > 0 ? "grid gap-x-8 gap-y-14 lg:grid-cols-[26vw_minmax(0,1fr)] lg:items-center" : ""}
      >
        <div>
          <SectionHeading className="-ml-[0.045em] lg:text-[8.5vw]">{social.heading}</SectionHeading>
          {social.intro && <p className="mt-6 max-w-[58ch] text-xl leading-relaxed">{social.intro}</p>}
          {/* Reaches a little past the text on both sides, and closer to the carousel when that's underneath. */}
          <Posy className="-mx-3 mt-5 max-w-[30rem] max-lg:-mb-6" />
        </div>
        {vertical.length > 0 && (
          <Carousel label={social.heading}>
            {vertical.map((post) => (
              <Post key={post._key} post={post} />
            ))}
          </Carousel>
        )}
      </div>

      {landscape.length > 0 && (
        <ul className={`mt-16 grid gap-x-6 gap-y-12 lg:mt-20 lg:gap-x-8 ${landscapeColumns(landscape.length)}`}>
          {landscape.map((post) => (
            <li key={post._key}>
              <Post post={post} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Fills the section's width without leaving a video alone on its row where that can be helped. */
function landscapeColumns(count: number): string {
  if (count === 1) return "mx-auto max-w-[960px]";
  if (count === 2 || count === 4) return "md:grid-cols-2";
  return "md:grid-cols-2 lg:grid-cols-3";
}

function Post({ post }: { post: EmbeddablePost }) {
  const { embed, url, cover, note } = post;
  return (
    <>
      <PostEmbed embed={embed} url={url} cover={cover} />
      {note && <p className="mt-4 max-w-[60ch] text-lg text-pretty text-grout/85 italic">{note}</p>}
    </>
  );
}

const isLandscape = (embed: SocialEmbed) => embed.platform === "youtube" && !embed.vertical;

type EmbeddablePost = SocialPost & { embed: SocialEmbed };

/** Links the site can't embed are skipped rather than shown broken. */
export function embeddablePosts(social: SocialContent): EmbeddablePost[] {
  return social.posts.flatMap((post) => {
    const embed = parseSocialUrl(post.url);
    return embed ? [{ ...post, embed }] : [];
  });
}
