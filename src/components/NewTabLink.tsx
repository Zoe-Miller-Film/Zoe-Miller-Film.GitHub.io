import { useEffect, useRef, type ReactNode } from "react";

type NewTabLinkProps = {
  href: string;
  /** What the link does, for screen readers. */
  label: string;
  /** Usually an image, which can react to hover with group-hover. */
  children: ReactNode;
  className?: string;
};

/** Wraps an image in a link that opens in a new tab, with an arrow badge that stands in for the cursor. */
export function NewTabLink({ href, label, children, className = "" }: NewTabLinkProps) {
  const linkRef = useFollowPointer<HTMLAnchorElement>();

  return (
    <a
      ref={linkRef}
      href={href}
      target="_blank"
      rel="noreferrer"
      // The badge stands in for the cursor on devices that have one.
      className={`group relative block overflow-hidden rounded-[3px] outline-offset-4 outline-current focus-visible:outline-2 can-hover:cursor-none ${className}`}
    >
      {children}
      <span className="sr-only">{label} (new tab)</span>
      <NewTabBadge />
    </a>
  );
}

/**
 * Follows the cursor while it's over the link, centred on it. Touch screens can't hover, so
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
