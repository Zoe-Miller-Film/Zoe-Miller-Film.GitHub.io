import { useLayoutEffect, useRef, useState, type RefObject } from "react";

export type ElementSize = {
  width: number;
  height: number;
};

/**
 * Layout size of an element (offsetWidth/Height, so CSS transforms don't affect it).
 * Re-measures on resize, which also catches web fonts swapping in.
 */
export function useElementSize<T extends HTMLElement>(): [RefObject<T | null>, ElementSize] {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ width: el.offsetWidth, height: el.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, size];
}
