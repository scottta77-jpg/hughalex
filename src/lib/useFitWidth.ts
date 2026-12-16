import { useLayoutEffect, type RefObject } from "react";

export const useFitWidth = (
  containerRef: RefObject<HTMLElement | null>,
  innerRef: RefObject<HTMLElement | null>,
  textKey: string,
  enabled = true,
  maxScale = Infinity,
) => {
  useLayoutEffect(() => {
    const container = containerRef.current;
    const inner = innerRef.current;
    if (!enabled || !container || !inner) return;
    let raf = 0;

    const fit = () => {
      container.style.removeProperty("font-size");
      const cs = getComputedStyle(container);
      const maxFontSize = parseFloat(cs.fontSize) * maxScale;
      const availWidth =
        container.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      let currentSize = parseFloat(cs.fontSize);

      for (let i = 0; i < 4; i++) {
        const innerWidth = inner.offsetWidth;
        if (!innerWidth || availWidth <= 0) return;
        const nextSize = Math.min(maxFontSize, (availWidth / innerWidth) * currentSize);
        if (Math.abs(nextSize / currentSize - 1) < 0.002) return;
        currentSize = nextSize;
        container.style.fontSize = `${currentSize}px`;
      }
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fit);
    };

    fit();
    const ro = new ResizeObserver(schedule);
    ro.observe(container);
    document.fonts?.ready.then(schedule);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      container.style.removeProperty("font-size");
    };
  }, [containerRef, innerRef, textKey, enabled, maxScale]);
};

