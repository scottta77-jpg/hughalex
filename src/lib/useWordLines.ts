import { useLayoutEffect, useState, type RefObject } from "react";

export const useWordLines = (
  containerRef: RefObject<HTMLElement | null>,
  textKey: string,
): number[] => {
  const [lines, setLines] = useState<number[]>([]);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let raf = 0;
    let mounted = true;

    const measure = () => {
      const next: number[] = [];
      let lastTop = NaN;
      let lineIndex = -1;
      el.querySelectorAll<HTMLElement>("[data-word]").forEach((word) => {
        if (lineIndex < 0 || Math.abs(word.offsetTop - lastTop) > 2) {
          lineIndex++;
          lastTop = word.offsetTop;
        }
        next.push(lineIndex);
      });
      setLines((prev) => (prev.join() === next.join() ? prev : next));
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };

    measure();
    document.fonts.ready.then(() => {
      if (mounted) schedule();
    });
    const ro = new ResizeObserver(schedule);
    ro.observe(el);

    return () => {
      mounted = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [containerRef, textKey]);

  return lines;
};

