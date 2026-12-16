import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";

const noop = () => {};

declare global {
  interface Window {
    __webildPending?: number;
  }
}

export const claimReady = (): (() => void) => {
  if (typeof window === "undefined") return noop;
  window.__webildPending = (window.__webildPending ?? 0) + 1;
  let active = true;
  return () => {
    if (active) {
      active = false;
      window.__webildPending = Math.max(0, (window.__webildPending ?? 1) - 1);
    }
  };
};

export function useWebildReady(ref?: RefObject<HTMLElement | null>, enabled = true) {
  const releaseRef = useRef(noop);
  useLayoutEffect(() => {
    if (!enabled) return;
    const rect = ref?.current?.getBoundingClientRect();
    if (
      rect &&
      (rect.bottom <= 0 ||
        rect.top >= window.innerHeight ||
        rect.width === 0 ||
        rect.height === 0)
    ) {
      return;
    }
    const release = claimReady();
    releaseRef.current = release;
    return release;
  }, [ref, enabled]);

  return useCallback(() => releaseRef.current(), []);
}

