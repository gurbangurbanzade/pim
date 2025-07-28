import { useEffect, useRef, useState } from 'react';

type Size = {
  width: number;
  height: number;
};

export function useResizeObserver<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const resizeObserver = useRef<ResizeObserver | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !ref.current) return;

    resizeObserver.current = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target === ref.current) {
          const { width, height } = entry.contentRect;
          setSize({ width, height });
        }
      }
    });

    resizeObserver.current.observe(ref.current);

    return () => {
      if (resizeObserver.current && ref.current) {
        resizeObserver.current.unobserve(ref.current);
      }
    };
  }, []);

  return { ref, ...size };
}
