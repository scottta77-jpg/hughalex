import { useEffect, type RefObject } from "react";

export const findNeighbourSection = (
  el: Element | null,
  dir: "prev" | "next",
): Element | null => {
  for (let cur = el; cur && cur !== document.body; cur = cur.parentElement) {
    const sibling = dir === "prev" ? cur.previousElementSibling : cur.nextElementSibling;
    if (sibling) return sibling;
  }
  return null;
};

const observeBody = (cb: () => void) => {
  cb();
  const obs = new MutationObserver(cb);
  obs.observe(document.body, { childList: true, subtree: true });
  return () => obs.disconnect();
};

export const useCoverNextSection = (ref: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    let appliedTo: HTMLElement | null = null;
    let touchedProps: string[] = [];

    const cleanup = () => {
      touchedProps.forEach((prop) => appliedTo?.style.removeProperty(prop));
      appliedTo = null;
      touchedProps = [];
    };

    const disconnect = observeBody(() => {
      const cur = ref.current;
      const next = cur ? (findNeighbourSection(cur, "next") as HTMLElement | null) : null;
      if (next === appliedTo) return;
      cleanup();
      if (!next) return;
      const cs = getComputedStyle(next);
      if (cs.position === "static") touchedProps.push("position");
      if (cs.zIndex === "auto") touchedProps.push("z-index");
      if (cs.backgroundColor === "rgba(0, 0, 0, 0)" || cs.backgroundColor === "transparent") {
        touchedProps.push("background-color");
      }
      const overrides: Record<string, string> = {
        position: "relative",
        "z-index": "2",
        "background-color": "var(--background)",
      };
      touchedProps.forEach((prop) => next.style.setProperty(prop, overrides[prop]));
      appliedTo = next;
    });

    return () => {
      disconnect();
      cleanup();
    };
  }, [ref]);
};

