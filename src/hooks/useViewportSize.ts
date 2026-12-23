import { useEffect, useState } from "react";

export type ViewportSize = {
  width: number;
  height: number;
};

const read = (): ViewportSize => ({
  width: window.innerWidth,
  height: window.innerHeight,
});

export function useViewportSize(): ViewportSize {
  const [size, setSize] = useState<ViewportSize>(read);

  useEffect(() => {
    const onResize = () => setSize(read());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return size;
}
