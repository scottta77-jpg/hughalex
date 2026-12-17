import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { animate, useReducedMotion } from "motion/react";
import { cn } from "../lib/cn";
import { Media } from "./Media";
import { useEagerOnNear } from "../lib/kitMotion";
import { PebbleOverlay, TEXTURES, textureUrl } from "./PebbleTexture";

export type QuotePolaroidItem = {
  imageSrc: string;
  imageAlt?: string;
};

const DESKTOP_MQ = "(min-width: 880px)";
const POLAROID_ROTATIONS = [-4, 2, -2];
const POLAROID_SHIFTS_X = [-3, 4, -1];
const DEFAULT_OVERLAP_SVH = 150;
const SETTLE_SVH = 236;
const START_SCALE = 14;
const END_SHIFT_Y = -5.3;
const DOT_RADIUS_RATIO = 0.2;
const DOT_COMPLETE = 0.74;
const REVEAL_START = 0.74;
const RANDOM_SPREAD = 0.1;

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const easeOutQuad = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : 1 - (1 - v) * (1 - v));

const subscribeDesktop = (cb: () => void) => {
  const mq = window.matchMedia(DESKTOP_MQ);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const useIsDesktop = () =>
  useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_MQ).matches,
    () => true,
  );

const splitQuoteIntoLines = (text: string, lineCount: number): string[] => {
  if (text.includes("\n")) {
    return text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }
  const words = text.trim().split(/\s+/);
  if (words.length < lineCount * 2) return [words.join(" ")];
  const targetLen = text.length / lineCount;
  const lines: string[] = [];
  let current: string[] = [];
  words.forEach((word) => {
    const candidate = [...current, word].join(" ");
    if (
      current.length &&
      lines.length < lineCount - 1 &&
      candidate.length > targetLen + word.length / 2
    ) {
      lines.push(current.join(" "));
      current = [word];
    } else {
      current.push(word);
    }
  });
  lines.push(current.join(" "));
  return lines;
};

const QuoteMarksSvg = ({ className, style }: { className?: string; style?: CSSProperties }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 116 42"
    style={style}
    className={cn(
      "fill-[color-mix(in_srgb,var(--muted-foreground)_60%,var(--background))]",
      className,
    )}
  >
    <path d="M46.1385 8.06617C43.7725 8.92656 41.8364 10.4322 40.3307 12.5832C38.8251 14.7342 38.0722 17.8531 38.0722 21.94V24.0372H45.6545V41.7827H28.7155V22.5853C28.7155 15.487 30.3287 10.0558 33.5552 6.29162C36.8892 2.5274 41.0837 0.430196 46.1385 0V8.06617ZM17.4228 8.06617C15.0567 8.92656 13.1209 10.4322 11.6152 12.5832C10.1095 14.7342 9.35668 17.8531 9.35668 21.94V24.0372H16.9389V41.7827H0V22.5853C0 15.487 1.6132 10.0558 4.83966 6.29162C8.17368 2.5274 12.368 0.430196 17.4228 0V8.06617Z" />
    <path d="M69.6072 33.717C71.9733 32.8566 73.9094 31.351 75.415 29.2C76.9207 27.049 77.6736 23.9301 77.6736 19.8432V17.746H70.0913V0.000454978H87.0302V19.1979C87.0302 26.2962 85.417 31.7274 82.1906 35.4916C78.8566 39.2558 74.662 41.353 69.6072 41.7832V33.717ZM98.323 33.717C100.689 32.8566 102.625 31.351 104.131 29.2C105.636 27.049 106.389 23.9301 106.389 19.8432V17.746H98.8069V0.000454978H115.746V19.1979C115.746 26.2962 114.133 31.7274 110.906 35.4916C107.572 39.2558 103.378 41.353 98.323 41.7832V33.717Z" />
  </svg>
);

const PolaroidCard = ({ item, className }: { item: QuotePolaroidItem; className?: string }) => (
  <div
    className={cn(
      "rounded-[4px] bg-[linear-gradient(175deg,var(--paper)_0%,var(--paper-shade)_100%)] shadow-[0_30px_80px_rgba(0,0,0,0.45)]",
      className,
    )}
  >
    <div className="relative aspect-[409/564] w-full overflow-hidden">
      <Media
        src={item.imageSrc}
        alt={item.imageAlt ?? ""}
        loading="lazy"
        sizes="(min-width: 880px) 26vw, 60vw"
        className="size-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-multiply"
        style={{
          backgroundImage: textureUrl(TEXTURES.paper),
          backgroundSize: "40%",
          backgroundRepeat: "repeat",
        }}
      />
    </div>
  </div>
);

type SampleDot = {
  line: number;
  nx: number;
  ny: number;
  base: number;
  rnd: number;
};

const sampleLineDots = (lineEls: HTMLElement[], stepPx: number): SampleDot[] => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const rects = lineEls.map((el) => el.getBoundingClientRect());
  const valid = rects.filter((r) => r.width > 2 && r.height > 2);
  if (!valid.length) return [];

  const minLeft = Math.min(...valid.map((r) => r.left));
  const totalWidth = Math.max(1, Math.max(...valid.map((r) => r.right)) - minLeft);
  const dots: SampleDot[] = [];

  lineEls.forEach((el, lineIdx) => {
    const rect = rects[lineIdx];
    if (rect.width < 2 || rect.height < 2) return;
    const relLeft = (rect.left - minLeft) / totalWidth;
    const relWidth = rect.width / totalWidth;
    const cs = getComputedStyle(el);
    const scale = 200 / rect.height;
    const cw = Math.max(2, Math.round(rect.width * scale));
    canvas.width = cw;
    canvas.height = 312;

    const probe = document.createElement("div");
    probe.style.cssText = "display:inline-block;width:0;height:0;overflow:hidden";
    el.appendChild(probe);
    const baselineOffset = probe.getBoundingClientRect().bottom - rect.top;
    el.removeChild(probe);

    ctx.clearRect(0, 0, cw, 312);
    ctx.font = `${cs.fontWeight} ${(parseFloat(cs.fontSize) || rect.height) * scale}px ${cs.fontFamily}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "white";

    const str =
      cs.textTransform === "uppercase"
        ? (el.textContent ?? "").trim().toUpperCase()
        : (el.textContent ?? "").trim();
    const measuredW = ctx.measureText(str).width || cw;

    ctx.save();
    ctx.translate(0, baselineOffset * scale + 56);
    ctx.scale(cw / measuredW, 1);
    ctx.fillText(str, 0, 0);
    ctx.restore();

    const imgData = ctx.getImageData(0, 0, cw, 312).data;
    for (let y = stepPx / 2; y < 312; y += stepPx) {
      for (let x = stepPx / 2; x < cw; x += stepPx) {
        if ((imgData[(Math.round(y) * cw + Math.round(x)) * 4 + 3] ?? 0) <= 110) continue;
        const nx = x / cw;
        dots.push({
          line: lineIdx,
          nx,
          ny: (y - 56) / 200,
          base: 1 - (relLeft + nx * relWidth),
          rnd: (((43758.5453 * Math.sin(12.9898 * x + 78.233 * y + 37 * lineIdx)) % 1) + 1) % 1,
        });
      }
    }
  });

  return dots;
};

const DesktopAboutQuote = ({
  title,
  description,
  items,
  overlap,
}: {
  title: string;
  description: string;
  items: QuotePolaroidItem[];
  overlap: number;
}) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const bgWrapRef = useRef<HTMLDivElement>(null);
  const settleBgRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const centerWrapRef = useRef<HTMLDivElement>(null);
  const linesWrapRef = useRef<HTMLDivElement>(null);
  const marksWrapRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const polaroidRefs = useRef<(HTMLDivElement | null)[]>([]);

  const reducedMotion = !!useReducedMotion();
  const lines = splitQuoteIntoLines(title, 3);
  const zoomSvh = overlap || DEFAULT_OVERLAP_SVH;

  useEffect(() => {
    const outer = outerRef.current;
    const sticky = stickyRef.current;
    const bgWrap = bgWrapRef.current;
    const settleBg = settleBgRef.current;
    const canvas = canvasRef.current;
    const centerWrap = centerWrapRef.current;
    const linesWrap = linesWrapRef.current;
    const marksWrap = marksWrapRef.current;
    const descEl = descRef.current;
    if (
      !outer ||
      !sticky ||
      !bgWrap ||
      !settleBg ||
      !canvas ||
      !centerWrap ||
      !linesWrap ||
      !marksWrap ||
      !descEl
    ) {
      return;
    }

    const ctx = canvas.getContext("2d");
    const lineEls = Array.from(linesWrap.querySelectorAll<HTMLElement>("[data-quote-line]"));
    let dots: SampleDot[] = [];
    let lineBoxes: { left: number; top: number; width: number; height: number }[] = [];
    let linesH = 0;
    let offsetCenterX = 0;
    let offsetCenterY = 0;
    let fillColor = "rgb(176,168,157)";
    let dpr = 1;
    let viewW = 0;
    let viewH = 0;
    let canvasDirty = false;
    let raf = 0;
    let slowFrames = 0;
    let prevTime = performance.now();
    let polaroidHeights: number[] = [];
    const cache = new Map<string, string>();

    const applyCached = (key: string, fn: (v: string) => void, val: string) => {
      if (cache.get(key) !== val) {
        cache.set(key, val);
        fn(val);
      }
    };

    const vu = () => Math.min(window.innerWidth / 100, window.innerHeight * 0.018);
    const shiftUnit = () => Math.min(window.innerHeight / 100, 0.625 * vu());

    const syncCanvasSize = () => {
      const targetDpr = Math.min(slowFrames > 20 ? 1 : 2, window.devicePixelRatio || 1);
      const w = window.innerWidth;
      const h = sticky.offsetHeight || window.innerHeight;
      if (targetDpr !== dpr || w !== viewW || h !== viewH) {
        dpr = targetDpr;
        viewW = w;
        viewH = h;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        canvasDirty = true;
      }
    };

    const measure = () => {
      cache.clear();
      polaroidHeights = polaroidRefs.current.map((el) => el?.offsetHeight ?? 0);
      lineEls.forEach((el) => (el.style.clipPath = "none"));
      linesWrap.style.transform = "none";
      centerWrap.style.transform = "translate(-50%, -50%)";
      marksWrap.style.transform = "none";
      descEl.style.transform = "translateX(-50%)";

      const centerRect = centerWrap.getBoundingClientRect();
      const linesRect = linesWrap.getBoundingClientRect();
      linesH = linesRect.height;
      offsetCenterX = linesRect.left + linesRect.width / 2 - (centerRect.left + centerRect.width / 2);
      offsetCenterY = linesRect.top + linesRect.height / 2 - (centerRect.top + centerRect.height / 2);
      lineBoxes = lineEls.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - linesRect.left - linesRect.width / 2,
          top: r.top - linesRect.top - linesRect.height / 2,
          width: r.width,
          height: r.height,
        };
      });
      fillColor = getComputedStyle(lineEls[0] ?? linesWrap).color || fillColor;
      dots = reducedMotion ? [] : sampleLineDots(lineEls, window.innerWidth < 880 ? 6.4 : 3.8);
    };

    const drawDots = (
      zoomProg: number,
      scaledBoxes: { left: number; top: number; width: number; height: number }[],
      lineReveals: number[],
    ) => {
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (canvasDirty) ctx.clearRect(0, 0, viewW, viewH);
      canvasDirty = false;
      if (zoomProg <= 0 || lineReveals.every((v) => v >= 1)) return;

      const dotPhase = Math.min(1, zoomProg / DOT_COMPLETE);
      const stepPx = window.innerWidth < 880 ? 6.4 : 3.8;
      const buckets: (Path2D | null)[] = Array(15).fill(null);

      for (const dot of dots) {
        const box = scaledBoxes[dot.line];
        if (!box || box.width < 1) continue;
        const grow = easeOutQuad(
          (dotPhase - (dot.base * (1 - RANDOM_SPREAD) + dot.rnd * RANDOM_SPREAD) * 0.91) / 0.09,
        );
        if (grow <= 0) continue;
        const alphaIdx = Math.round(grow * (1 - clamp((lineReveals[dot.line] - dot.nx) / 0.05)) * 14);
        if (alphaIdx <= 0) continue;
        const cx = box.left + dot.nx * box.width;
        const cy = box.top + dot.ny * box.height;
        const r = (box.height / 200) * stepPx * DOT_RADIUS_RATIO * grow;
        if (cx + r < 0 || cx - r > viewW || cy + r < 0 || cy - r > viewH) continue;
        let path = buckets[alphaIdx];
        if (!path) {
          path = new Path2D();
          buckets[alphaIdx] = path;
        }
        path.moveTo(cx + r, cy);
        path.arc(cx, cy, r, 0, Math.PI * 2);
      }

      ctx.fillStyle = fillColor;
      for (let i = 1; i <= 14; i++) {
        const path = buckets[i];
        if (path) {
          ctx.globalAlpha = i / 14;
          ctx.fill(path);
          canvasDirty = true;
        }
      }
      ctx.globalAlpha = 1;
    };

    const update = (now: number) => {
      raf = 0;
      const dt = now - prevTime;
      prevTime = now;
      slowFrames = dt > 30 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      syncCanvasSize();

      const h = viewH || window.innerHeight;
      const svh = h / 100;
      const outerRect = outer.getBoundingClientRect();
      const scrolled = -outerRect.top;
      if (outerRect.bottom < -h || outerRect.top > 2 * h) return;

      const zoomProg = clamp(scrolled / (zoomSvh * svh));
      const settleProg = clamp((scrolled - zoomSvh * svh) / (SETTLE_SVH * svh));
      const pastEnd = Math.max(0, scrolled - (zoomSvh + SETTLE_SVH) * svh);

      applyCached(
        "field",
        (v) => (bgWrap.style.opacity = v),
        !overlap || scrolled >= zoomSvh * svh ? clamp(1 - pastEnd / h).toFixed(3) : "0",
      );
      applyCached(
        "fieldY",
        (v) => (bgWrap.style.transform = v),
        pastEnd > 0 ? `translate3d(0,${Math.min(pastEnd, h).toFixed(1)}px,0)` : "none",
      );
      applyCached(
        "settle",
        (v) => (settleBg.style.opacity = v),
        clamp((settleProg - 82 / 212) / (130 / 212)).toFixed(3),
      );

      const easedZoom = reducedMotion ? 1 : easeOutQuad(zoomProg);
      const scale = START_SCALE - (START_SCALE - 1) * easedZoom;
      const shiftY = END_SHIFT_Y * easedZoom * shiftUnit();

      applyCached(
        "wrap",
        (v) => (centerWrap.style.transform = v),
        `translate(-50%, calc(-50% + ${shiftY.toFixed(2)}px))`,
      );

      const originX = window.innerWidth / 2 + offsetCenterX;
      const originY = h / 2 + shiftY + offsetCenterY;
      const scaledBoxes = lineBoxes.map((b) => ({
        left: originX + b.left * scale,
        top: originY + b.top * scale,
        width: b.width * scale,
        height: b.height * scale,
      }));

      const showDomText = zoomProg > REVEAL_START;
      applyCached("vis", (v) => (linesWrap.style.visibility = v), showDomText ? "" : "hidden");
      applyCached(
        "scale",
        (v) => (linesWrap.style.transform = v),
        showDomText ? `scale(${scale.toFixed(4)})` : "none",
      );

      const expandHalf = (linesH * (scale - 1)) / 2;
      applyCached("marks", (v) => (marksWrap.style.transform = v), `translateY(${(-expandHalf).toFixed(1)}px)`);
      applyCached(
        "desc",
        (v) => (descEl.style.transform = v),
        `translate(-50%, ${expandHalf.toFixed(1)}px) scale(${scale.toFixed(4)})`,
      );

      const descHide = items.length ? clamp((settleProg - 74 / 212) / (36 / 212)) : 0;
      applyCached(
        "descFade",
        (v) => (descEl.style.opacity = v),
        (0.85 * clamp((zoomProg - REVEAL_START) / (1 - REVEAL_START)) * (1 - descHide)).toFixed(3),
      );

      const lineSpan = Math.max(1e-4, 0.92 - REVEAL_START) / Math.max(1, lineEls.length);
      const lineReveals = lineEls.map((_, idx) =>
        reducedMotion ? +!!showDomText : clamp((zoomProg - (REVEAL_START + idx * lineSpan)) / lineSpan),
      );

      lineEls.forEach((el, idx) => {
        const rev = lineReveals[idx];
        applyCached(
          `line${idx}`,
          (v) => (el.style.clipPath = v),
          rev >= 1
            ? "none"
            : `polygon(0 -15%, ${(118 * rev).toFixed(2)}% -15%, ${(118 * rev - 18).toFixed(2)}% 115%, 0 115%)`,
        );
      });

      if (!reducedMotion) drawDots(zoomProg, scaledBoxes, lineReveals);

      polaroidRefs.current.forEach((el, idx) => {
        if (!el) return;
        const startAt = (74 + 44 * idx) / 212;
        const cardProg = easeOutQuad(clamp((settleProg - startAt) / (36 / 212)));
        const cardH = polaroidHeights[idx] || 1;
        const startY = ((h / 2 + cardH / 2) / cardH) * 100 + 35;
        const rot = POLAROID_ROTATIONS[idx % POLAROID_ROTATIONS.length];
        applyCached(
          `photo${idx}`,
          (v) => (el.style.transform = v),
          `translate(${POLAROID_SHIFTS_X[idx % POLAROID_SHIFTS_X.length]}%, ${(
            startY *
            (1 - cardProg)
          ).toFixed(2)}%) rotate(${(-2 * rot + 3 * rot * cardProg).toFixed(2)}deg)`,
        );
        applyCached(
          `photoVis${idx}`,
          (v) => (el.style.visibility = v),
          settleProg > startAt ? "visible" : "hidden",
        );
      });
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const remeasure = () => {
      syncCanvasSize();
      measure();
      schedule();
    };

    remeasure();
    document.fonts?.ready.then(remeasure);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
    };
  }, [reducedMotion, zoomSvh, overlap, title, description, items.length]);

  return (
    <div
      ref={outerRef}
      className="pointer-events-none relative"
      style={
        {
          height: `${zoomSvh + SETTLE_SVH + 100}svh`,
          marginTop: overlap ? `-${overlap + 100}svh` : undefined,
          "--vu": "min(1vw, 1.8svh)",
        } as CSSProperties
      }
    >
      <div
        id="about"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[235svh]"
      />
      <div ref={stickyRef} className="sticky top-0 h-svh w-full">
        <div
          ref={bgWrapRef}
          aria-hidden="true"
          className="absolute inset-0"
          style={{ opacity: +!overlap }}
        >
          <PebbleOverlay src={TEXTURES.grass} tile="170px" base="var(--fog)" />
          <div ref={settleBgRef} className="absolute inset-0 opacity-0">
            <PebbleOverlay base="var(--background)" />
          </div>
        </div>

        <div className="absolute inset-0 overflow-hidden">
          <canvas ref={canvasRef} aria-hidden="true" className="absolute left-0 top-0 z-10" />
          <h2 className="sr-only">{title.replace(/\s+/g, " ").trim()}</h2>
          <p className="sr-only">{description}</p>

          <div
            ref={centerWrapRef}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 z-[11] w-max text-center"
            style={{ transform: "translate(-50%, -50%)" }}
          >
            <div ref={marksWrapRef}>
              <QuoteMarksSvg
                className="mx-auto h-auto"
                style={{ width: "clamp(60px, calc(7 * var(--vu)), 130px)" }}
              />
            </div>

            <div
              ref={linesWrapRef}
              className="mt-[calc(48/14.4*var(--vu))] block whitespace-nowrap text-[length:calc(9.5*var(--vu))] uppercase leading-[0.92] tracking-[-0.015em] text-muted-foreground [font-family:var(--font-heading)] [font-weight:var(--heading-weight)]"
              style={{ visibility: reducedMotion ? undefined : "hidden" }}
            >
              {lines.map((line, idx) => (
                <div key={idx} data-quote-line className="mx-auto block w-max">
                  {line}
                </div>
              ))}
            </div>

            <p
              ref={descRef}
              className="absolute left-1/2 top-full mt-[calc(48/14.4*var(--vu))] w-max max-w-[min(30em,86vw)] origin-top text-balance text-[length:max(13px,calc(1.05*var(--vu)))] leading-[1.625] text-foreground"
              style={{
                opacity: reducedMotion ? 0.85 : 0,
                transform: "translateX(-50%)",
              }}
            >
              {description}
            </p>
          </div>

          <div className="absolute inset-0 z-20 grid place-items-center">
            {items.map((item, idx) => (
              <div
                key={idx}
                ref={(el) => {
                  polaroidRefs.current[idx] = el;
                }}
                className="pointer-events-auto relative col-start-1 row-start-1 w-[clamp(260px,calc(26*var(--vu)),620px)] will-change-transform"
                style={{ visibility: reducedMotion ? "visible" : "hidden" }}
              >
                <PolaroidCard item={item} className="p-[12px]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const MobileAboutQuote = ({
  title,
  description,
  items,
  pageTexture,
}: {
  title: string;
  description: string;
  items: QuotePolaroidItem[];
  pageTexture: boolean;
}) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const litLineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimLineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const polaroidRefs = useRef<(HTMLDivElement | null)[]>([]);

  const reducedMotion = !!useReducedMotion();
  const lines = splitQuoteIntoLines(title, 3);

  useEffect(() => {
    const outer = outerRef.current;
    const sticky = stickyRef.current;
    const content = contentRef.current;
    const descEl = descRef.current;
    if (!outer || !sticky || !content || !descEl) return;

    let raf = 0;
    let revealed = false;
    let anims: { stop: () => void }[] = [];

    const setLineProgress = (idx: number, prog: number) => {
      const lit = litLineRefs.current[idx];
      const dim = dimLineRefs.current[idx];
      if (lit) {
        lit.style.clipPath =
          prog >= 1
            ? "none"
            : `polygon(0 -15%, ${(118 * prog).toFixed(2)}% -15%, ${(118 * prog - 18).toFixed(2)}% 115%, 0 115%)`;
      }
      if (dim) dim.style.opacity = prog >= 1 ? "0" : "0.3";
    };

    const setRevealed = (next: boolean) => {
      if (next === revealed) return;
      revealed = next;
      anims.forEach((a) => a.stop());
      anims = [];
      if (!next) {
        lines.forEach((_, idx) => setLineProgress(idx, 0));
        descEl.style.opacity = "0";
        return;
      }
      lines.forEach((_, idx) =>
        anims.push(
          animate(0, 1, {
            delay: 0.22 * idx,
            duration: reducedMotion ? 0 : 0.9,
            ease: [0.45, 0, 0.55, 1],
            onUpdate: (p) => setLineProgress(idx, p),
          }),
        ),
      );
      anims.push(
        animate(0, 0.85, {
          delay: reducedMotion ? 0 : 0.9,
          duration: reducedMotion ? 0 : 0.9,
          ease: [0.45, 0, 0.55, 1],
          onUpdate: (p) => (descEl.style.opacity = p.toFixed(3)),
        }),
      );
    };

    const update = () => {
      raf = 0;
      const viewH = sticky.offsetHeight || window.innerHeight;
      const rect = outer.getBoundingClientRect();
      if (rect.bottom < -viewH || rect.top > 2 * viewH) return;

      const enterProg = clamp(1 - rect.top / viewH);
      const eased = reducedMotion ? 1 : 1 - (1 - enterProg) * (1 - enterProg);
      content.style.transform = `translate3d(0, ${(55 * (1 - eased)).toFixed(3)}%, 0) scale(${(
        1.25 -
        0.25 * eased
      ).toFixed(4)})`;
      setRevealed(enterProg >= 0.86);

      const totalProg = clamp((viewH - rect.top) / Math.max(1, rect.height));
      polaroidRefs.current.forEach((el, idx) => {
        if (!el) return;
        const startAt = (126 + 44 * idx) / 300;
        const cardProg = reducedMotion
          ? +(totalProg > startAt)
          : easeOutQuad(clamp((totalProg - startAt) / (36 / 300)));
        const cardH = el.offsetHeight || 1;
        const startY = ((viewH / 2 + cardH / 2) / cardH) * 100 + 35;
        const rot = POLAROID_ROTATIONS[idx % POLAROID_ROTATIONS.length];
        el.style.transform = `translate(${POLAROID_SHIFTS_X[idx % POLAROID_SHIFTS_X.length]}%, ${(
          startY *
          (1 - cardProg)
        ).toFixed(2)}%) rotate(${(-2 * rot + 3 * rot * cardProg).toFixed(2)}deg)`;
        el.style.visibility = totalProg > startAt ? "visible" : "hidden";
      });
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      anims.forEach((a) => a.stop());
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reducedMotion, lines.length, items.length]);

  return (
    <div ref={outerRef} className={cn("relative h-[300lvh]", !pageTexture && "bg-background")}>
      <div
        id="about"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[15lvh]"
      />
      <div
        ref={stickyRef}
        className="sticky top-0 h-lvh w-full overflow-hidden"
        style={{ "--pu": "min(1vw, calc(0.5 * max(1lvh, 6.4px)))" } as CSSProperties}
      >
        {!pageTexture && <PebbleOverlay base="var(--background)" />}
        <h2 className="sr-only">{title}</h2>
        <p className="sr-only">{description}</p>

        <div aria-hidden="true" className="absolute inset-0 z-10 grid place-items-center">
          <div ref={contentRef} className="w-max text-center will-change-transform">
            <QuoteMarksSvg
              className="mx-auto h-auto"
              style={{ width: "clamp(60px, 7vw, 130px)" }}
            />
            <div className="mt-10 block whitespace-nowrap text-[length:min(calc(19*var(--pu)),16.5vw)] uppercase leading-[0.92] tracking-[-0.015em] text-muted-foreground [font-family:var(--font-heading)] [font-weight:var(--heading-weight)]">
              {lines.map((line, idx) => (
                <div key={idx} className="relative mx-auto block w-max">
                  <div
                    ref={(el) => {
                      dimLineRefs.current[idx] = el;
                    }}
                    className="pointer-events-none absolute inset-0 select-none opacity-30"
                  >
                    {line}
                  </div>
                  <div
                    ref={(el) => {
                      litLineRefs.current[idx] = el;
                    }}
                    className="relative block"
                    style={{ clipPath: "polygon(0 -15%, 0% -15%, -18% 115%, 0 115%)" }}
                  >
                    {line}
                  </div>
                </div>
              ))}
            </div>
            <p
              ref={descRef}
              className="mx-auto mt-10 max-w-[min(30em,86vw)] whitespace-normal text-[length:0.9375rem] leading-relaxed text-foreground opacity-0"
            >
              {description}
            </p>
          </div>
        </div>

        <div className="absolute inset-0 z-20 grid place-items-center">
          {items.map((item, idx) => (
            <div
              key={idx}
              ref={(el) => {
                polaroidRefs.current[idx] = el;
              }}
              className="pointer-events-auto relative col-start-1 row-start-1 w-[min(260px,calc(66.67*var(--pu)))] will-change-transform"
              style={{ visibility: "hidden" }}
            >
              <PolaroidCard item={item} className="p-[7px] pb-[11px]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default function AboutQuotePolaroids({
  title = "",
  description = "",
  items = [],
  overlap = 0,
  pageTexture = false,
  ariaLabel,
  className,
}: {
  title?: string;
  description?: string;
  items?: QuotePolaroidItem[];
  overlap?: number;
  pageTexture?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isDesktop = useIsDesktop();
  useEagerOnNear(sectionRef, "150%");

  return (
    <section
      ref={sectionRef}
      data-scene
      aria-label={ariaLabel ?? title.replace(/\s+/g, " ").trim()}
      className={cn(
        "relative z-[3] overflow-x-clip text-foreground lg:pointer-events-none",
        className,
      )}
    >
      {isDesktop ? (
        <DesktopAboutQuote
          title={title}
          description={description}
          items={items}
          overlap={overlap}
        />
      ) : (
        <MobileAboutQuote
          title={title}
          description={description}
          items={items}
          pageTexture={pageTexture}
        />
      )}
    </section>
  );
}

