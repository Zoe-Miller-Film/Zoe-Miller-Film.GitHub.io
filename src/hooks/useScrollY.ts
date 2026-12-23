import { useEffect, useState } from "react";

/** Current vertical scroll offset, clamped at 0 so iOS overscroll bounce doesn't go negative. */
export function useScrollY(): number {
  const [scrollY, setScrollY] = useState(() => Math.max(0, window.scrollY));

  useEffect(() => {
    const onScroll = () => setScrollY(Math.max(0, window.scrollY));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return scrollY;
}
