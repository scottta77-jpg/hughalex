import { useEffect, useState, type RefObject } from "react";

export const useEagerOnNear = (ref: RefObject<HTMLElement | null>, margin = "150%") => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.querySelectorAll("img").forEach((img) => {
            if (img.loading === "lazy") img.loading = "eager";
          });
          obs.disconnect();
        }
      },
      { rootMargin: `${margin} 0px` },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, margin]);
};

export type MotionTokens = {
  ease: [number, number, number, number];
  easeInOut: [number, number, number, number];
  fast: number;
  base: number;
  slow: number;
  distance: string;
};

const DEFAULT_TOKENS: MotionTokens = {
  ease: [0.22, 1, 0.36, 1],
  easeInOut: [0.65, 0, 0.35, 1],
  fast: 0.3,
  base: 0.7,
  slow: 1.2,
  distance: "24px",
};

const parseBezier = (
  raw: string,
  fallback: [number, number, number, number],
): [number, number, number, number] => {
  const m = raw.match(/cubic-bezier\(([^)]+)\)/);
  if (!m) return fallback;
  const nums = m[1].split(",").map((s) => Number(s.trim()));
  return nums.length === 4 && nums.every((n) => Number.isFinite(n))
    ? (nums as [number, number, number, number])
    : fallback;
};

const parseDuration = (raw: string, fallback: number): number => {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  const val = parseFloat(trimmed);
  if (!Number.isFinite(val)) return fallback;
  return trimmed.endsWith("ms") ? val / 1000 : val;
};

export const readMotionTokens = (el?: Element | null): MotionTokens => {
  if (typeof window === "undefined") return DEFAULT_TOKENS;
  const style = getComputedStyle(el ?? document.documentElement);
  const prop = (name: string) => style.getPropertyValue(name);
  return {
    ease: parseBezier(prop("--ease-out"), DEFAULT_TOKENS.ease),
    easeInOut: parseBezier(prop("--ease-in-out"), DEFAULT_TOKENS.easeInOut),
    fast: parseDuration(prop("--dur-fast"), DEFAULT_TOKENS.fast),
    base: parseDuration(prop("--dur-base"), DEFAULT_TOKENS.base),
    slow: parseDuration(prop("--dur-slow"), DEFAULT_TOKENS.slow),
    distance: prop("--reveal-distance").trim() || DEFAULT_TOKENS.distance,
  };
};

export const useMotionTokens = (): MotionTokens => {
  const [tokens, setTokens] = useState<MotionTokens>(DEFAULT_TOKENS);
  useEffect(() => {
    setTokens(readMotionTokens());
  }, []);
  return tokens;
};

export const clampRange = (start: number, end: number): [number, number] => {
  const clampedEnd = Math.min(1, Math.max(0.001, end));
  return [Math.min(clampedEnd - 0.001, Math.max(0, start)), clampedEnd];
};

