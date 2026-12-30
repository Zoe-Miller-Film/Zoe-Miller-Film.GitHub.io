import { useEffect, useState } from "react";

const read = (limit: number) => Math.min(limit, Math.max(0, window.scrollY));

/**
 * Current vertical scroll offset, clamped at 0 so iOS overscroll bounce doesn't go negative.
 * Stops counting at `limit`, so scrolling beyond it re-renders nothing.
 */
export function useScrollY(limit: number): number {
  const [scrollY, setScrollY] = useState(() => read(limit));

  useEffect(() => {
    const onScroll = () => setScrollY(read(limit));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [limit]);

  return scrollY;
}
