import { Children, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";

type CarouselProps = {
  /** What's in it, for screen readers. */
  label: string;
  /** One element per item. */
  children: ReactNode;
};

/** Items in view from Tailwind's sm breakpoint up. Phones show one and a bit. */
const IN_VIEW = 3;
/** How far a finger has to travel sideways to count as a swipe, in px. */
const SWIPE_DISTANCE = 40;

const mod = (n: number, length: number) => ((n % length) + length) % length;

/**
 * A row showing three items at a time that moves one along per click or swipe, and loops forever.
 * Items are looped with CSS `order` rather than by moving or copying them, because either would reload the video players.
 */
export function Carousel({ label, children }: CarouselProps) {
  const items = Children.toArray(children);
  const count = items.length;
  const listRef = useRef<HTMLUListElement>(null);
  const swipeStart = useRef<{ x: number; y: number }>(undefined);
  /** `lead` is how many items wait out of view on the left, so there's something to slide away. Zero at rest. */
  const [{ first, lead }, setPosition] = useState({ first: 0, lead: 0 });

  const move = (direction: 1 | -1) => {
    const list = listRef.current;
    const [a, b] = list ? [...list.children].map((el) => el.getBoundingClientRect().width) : [];
    if (!list || !a || !b) return;
    const pitch = a + parseFloat(getComputedStyle(list).columnGap);
    const spare = Math.max(0, count - Math.round(list.clientWidth / pitch));
    const animated = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Mid-slide, carry on from wherever it's got to, but never further out than there are items to show.
    const offset = new DOMMatrix(getComputedStyle(list).transform).m41 + direction * pitch;
    const from = Math.max(-spare * pitch, Math.min(spare * pitch, offset));

    flushSync(() =>
      setPosition((now) => ({
        first: mod(now.first + direction, count),
        lead: animated && from > 0 ? spare : 0,
      })),
    );
    list.getAnimations().forEach((animation) => animation.cancel());
    if (!animated) return;
    const slide = list.animate([{ transform: `translateX(${from}px)` }, { transform: "translateX(0)" }], {
      duration: 450,
      easing: "cubic-bezier(0.3, 0.9, 0.3, 1)",
    });
    slide.onfinish = () => setPosition((now) => ({ ...now, lead: 0 }));
  };

  // Tabbing to an item that's out of view brings it to the front.
  const revealFocused = ({ currentTarget, target }: FocusEvent<HTMLLIElement>, index: number) => {
    const list = listRef.current;
    if (!list || !target.matches(":focus-visible")) return;
    const bounds = list.getBoundingClientRect();
    const item = currentTarget.getBoundingClientRect();
    if (item.left < bounds.left - 1 || item.right > bounds.right + 1) setPosition({ first: index, lead: 0 });
  };

  const onPointerDown = (event: PointerEvent) => {
    swipeStart.current = event.pointerType === "mouse" ? undefined : { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: PointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = undefined;
    if (!start || count < 2) return;
    const x = event.clientX - start.x;
    // With this few, they're all in view already on anything wider than a phone.
    if (count <= IN_VIEW && window.matchMedia("(min-width: 40rem)").matches) return;
    if (Math.abs(x) >= SWIPE_DISTANCE && Math.abs(x) > Math.abs(event.clientY - start.y)) move(x < 0 ? 1 : -1);
  };

  const arrowVisibility = count > IN_VIEW ? "" : "sm:hidden";

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      className="mx-auto grid w-full max-w-[1220px] min-w-0 grid-cols-2 items-center gap-4 md:grid-cols-[3rem_minmax(0,1fr)_3rem]"
    >
      {count > 1 && (
        <ArrowButton
          direction="previous"
          onClick={() => move(-1)}
          className={`row-start-2 justify-self-end md:row-start-1 ${arrowVisibility}`}
        />
      )}
      {/* Runs to the screen's edge on phones. The padding keeps focus rings unclipped, and is narrower than the
          gap on the left so the item before never peeks in. */}
      <div
        className="col-span-2 row-start-1 -mr-6 -ml-3 touch-pan-y overflow-clip py-2 pr-6 pl-3 sm:-mr-3 sm:pr-3 md:col-span-1 md:col-start-2 md:mx-0 md:px-2"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = undefined)}
      >
        <ul
          ref={listRef}
          className={`flex gap-(--gap) [--gap:1rem] [--item:min(75%,340px)] sm:[--item:calc((100%_-_2_*_var(--gap))_/_3)] xl:[--gap:1.5rem] ${
            count <= IN_VIEW ? "sm:justify-center" : ""
          }`}
          style={{ translate: `calc(${-lead} * (var(--item) + var(--gap)))` }}
        >
          {items.map((item, i) => (
            <li
              key={i}
              className="w-(--item) shrink-0"
              style={{ order: mod(i - first + lead, count) }}
              onFocus={(event) => revealFocused(event, i)}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
      {count > 1 && (
        <ArrowButton
          direction="next"
          onClick={() => move(1)}
          className={`row-start-2 md:col-start-3 md:row-start-1 ${arrowVisibility}`}
        />
      )}
    </div>
  );
}

type ArrowButtonProps = {
  direction: "previous" | "next";
  onClick: () => void;
  className: string;
};

function ArrowButton({ direction, onClick, className }: ArrowButtonProps) {
  return (
    <button
      type="button"
      aria-label={direction === "next" ? "Next post" : "Previous post"}
      onClick={onClick}
      className={`grid size-12 cursor-pointer place-items-center rounded-full bg-grout text-cream outline-offset-4 outline-grout transition-[scale,background-color] duration-300 hover:bg-veil focus-visible:outline-2 active:scale-90 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-6 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
      >
        <path d={direction === "next" ? "m9 5 7 7-7 7" : "m15 5-7 7 7 7"} />
      </svg>
    </button>
  );
}
