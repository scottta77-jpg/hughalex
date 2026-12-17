import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { animate, useReducedMotion } from "motion/react";
import useEmblaCarousel from "embla-carousel-react";
import { cn } from "../lib/cn";
import { resolveMediaSrc } from "../lib/mediaSrc";
import { Media } from "./Media";
import { useEagerOnNear } from "../lib/kitMotion";
import { GoldCardFace } from "./GoldCardFace";
import { PebbleOverlay, TEXTURES, textureUrl } from "./PebbleTexture";
import { useFitWidth } from "../lib/useFitWidth";

export type GalleryCardItem = {
  marker?: string;
  title: string;
  stat?: string;
  playLabel?: string;
  href?: string;
  imageSrc: string;
  imageAlt?: string;
  videoSrc?: string;
  youtubeId?: string;
  bandcampEmbedUrl?: string;
  playerTitle?: string;
  closeLabel?: string;
  externalUrl?: string;
  externalLabel?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
};

const isPlayableItem = (item?: GalleryCardItem | null) =>
  !!(item && (item.videoSrc || item.youtubeId || item.bandcampEmbedUrl));

const Y_OFFSETS = [-10, 12, -15, 8, -5];
const DEFAULT_YARDS: (number | string)[] = [10, 20, 30, 40, 50, 40, 30, 20, 10];
const HASH_PATTERN = ["hash", "hash", "hash", "hash", "line", "hash", "hash", "hash", "hash"] as const;
const YEAR_SYNC_RATIO = 0.6;

const extractYears = (items: GalleryCardItem[]) => [
  "",
  "",
  ...items.map(
    (item) =>
      item.marker ??
      item.stat?.split("·")[0]?.trim() ??
      item.stat?.match(/\b(?:19|20)\d{2}s?\b/)?.[0] ??
      "",
  ),
  "",
  "",
];

type FieldTick = "hash" | "line" | { yard: number | string };

const buildFieldTicks = (labels: (number | string)[]): FieldTick[] => [
  ...HASH_PATTERN,
  ...labels.flatMap((yard) => [{ yard }, ...HASH_PATTERN]),
];

const DESKTOP_MQ = "(min-width: 880px)";
const MAX_VIEWPORT_W = 1728;
const WIPE_SPAN = 0.215 / 0.615;
const FLIGHT_START = 0.02 / 0.615;
const FLIGHT_SPAN = 0.13 / 0.615;
const LIGHT_FADE_RANGE: [number, number] = [0.4 / 0.615, 0.492 / 0.615];
const HEAD_FADE_RANGE: [number, number] = [0.431 / 0.615, 0.493 / 0.615];
const FOG_FADE_RANGE: [number, number] = [0.492 / 0.615, 1];

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const normRange = (v: number, [a, b]: [number, number]) => clamp((v - a) / (b - a));
const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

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

const HEADING_GRADIENT_STYLE: CSSProperties = {
  backgroundImage: "linear-gradient(to bottom, var(--rich) 49%, transparent 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

const PLAIN_GLARE_STYLE: CSSProperties = {
  background:
    "linear-gradient(102deg, transparent 36%, rgb(255 255 255 / 0.28) 46%, rgb(255 255 255 / 0.62) 50%, rgb(255 255 255 / 0.28) 54%, transparent 64%)",
  backgroundSize: "260% 100%",
  backgroundPositionX: "calc(var(--mxf, 0.5) * 100%)",
  mixBlendMode: "screen",
  opacity: "calc(0.85 * var(--hover, 0))",
  transition: "opacity 0.25s ease",
};

const PLAIN_DODGE_STYLE: CSSProperties = {
  background:
    "linear-gradient(115deg, color-mix(in srgb, var(--accent) 16%, transparent) 0%, transparent 38%, transparent 62%, color-mix(in srgb, var(--tint-3) 16%, transparent) 100%)",
  mixBlendMode: "color-dodge",
  opacity: "calc(0.7 * var(--hover, 0))",
  transition: "opacity 0.3s ease",
};

const renderPlainCard = (item: GalleryCardItem, eager = false) => (
  <>
    <div className="relative size-full overflow-hidden rounded-[4%]">
      <Media
        src={item.imageSrc}
        alt=""
        aria-hidden="true"
        loading={eager ? "eager" : "lazy"}
        sizes="(min-width: 880px) 20vw, 75vw"
        draggable={false}
        className="size-full object-cover"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={PLAIN_GLARE_STYLE} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={PLAIN_DODGE_STYLE} />
    </div>
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[4%]"
      style={{
        boxShadow:
          "inset 0 0 0 1px rgb(255 255 255 / calc(0.5 * var(--hover, 0))), inset 0 0 calc(18px * var(--hover, 0)) rgb(255 255 255 / calc(0.18 * var(--hover, 0)))",
        transition: "box-shadow 0.25s ease",
      }}
    />
  </>
);

const renderGoldCard = (item: GalleryCardItem, eager = false) => (
  <GoldCardFace src={item.imageSrc} eager={eager} />
);

const CARD_DROP_SHADOW =
  "drop-shadow(0 calc(8px + 26px * var(--hover, 0)) calc(16px + 34px * var(--hover, 0)) rgb(0 0 0 / calc(0.28 + 0.32 * var(--hover, 0))))";

const DesktopCardCaption = ({ item }: { item: GalleryCardItem }) => (
  <div
    className="mt-[calc(20/14.4*var(--vu))] w-[max(100%,248px)] text-center"
    style={{
      transform: "translateY(calc(var(--hover, 0) * 24px))",
      transition: "transform 0.25s ease",
    }}
  >
    <p className="font-mono text-[length:max(13px,calc(0.95*var(--vu)))] uppercase leading-[1.55] tracking-[0.12em] text-foreground">
      {item.title}
    </p>
    {item.stat && (
      <p className="mt-2 font-mono text-[length:max(11px,calc(0.78*var(--vu)))] uppercase leading-[1.55] tracking-[0.16em] text-muted-foreground opacity-80">
        {item.stat}
      </p>
    )}
  </div>
);

const MobileCardCaption = ({ item }: { item: GalleryCardItem }) => (
  <>
    <p className="mt-[clamp(1rem,1.5vw,1.35rem)] w-full text-balance text-center font-mono text-[length:clamp(0.75rem,0.95vw,0.855rem)] uppercase leading-[1.55] tracking-[0.12em] text-foreground">
      {item.title}
    </p>
    {item.stat && (
      <p className="mt-2 w-full text-balance text-center font-mono text-[length:clamp(0.625rem,0.78vw,0.702rem)] uppercase leading-[1.55] tracking-[0.16em] text-muted-foreground opacity-80">
        {item.stat}
      </p>
    )}
  </>
);

const FramedCard = ({ item }: { item: GalleryCardItem }) => (
  <div className="rounded-[4px] bg-[linear-gradient(135deg,var(--tint-1)_0%,var(--secondary)_38%,color-mix(in_srgb,var(--tint-1)_70%,var(--background))_62%,var(--secondary)_100%)] p-[3.2%] shadow-[0_1.5rem_3rem_-0.5rem_rgba(0,0,0,0.65)]">
    <Media
      src={item.imageSrc}
      alt={item.imageAlt ?? item.title}
      loading="lazy"
      className="aspect-[3/4] w-full rounded-[2px] object-cover"
    />
  </div>
);

const FittedSectionHeading = ({
  title,
  className,
  style,
}: {
  title: string;
  className?: string;
  style?: CSSProperties;
}) => {
  const outerRef = useRef<HTMLHeadingElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  useFitWidth(outerRef, innerRef, title);

  return (
    <h2
      ref={outerRef}
      style={{ ...HEADING_GRADIENT_STYLE, ...style }}
      className={cn(
        "relative w-full px-[1.5vw] text-center text-[length:clamp(3rem,15vw,20rem)] uppercase leading-[0.83] tracking-[-0.03em] [font-family:var(--font-heading)] [font-weight:var(--heading-weight)]",
        className,
      )}
    >
      <div ref={innerRef} className="inline-block whitespace-nowrap">
        {title}
      </div>
    </h2>
  );
};

const YardLineField = ({
  count,
  lineRef,
  labels,
}: {
  count: number;
  lineRef: RefObject<HTMLDivElement | null>;
  labels: (number | string)[];
}) => (
  <div
    ref={lineRef}
    aria-hidden="true"
    className="pointer-events-none absolute left-0 top-0 z-[15] flex h-full items-center justify-between px-[2vw] will-change-transform"
    style={{
      width: `calc(76vw * ${count})`,
      maskImage: "linear-gradient(to bottom, transparent 0%, rgb(0 0 0 / 0.4) 50%, black 100%)",
      WebkitMaskImage:
        "linear-gradient(to bottom, transparent 0%, rgb(0 0 0 / 0.4) 50%, black 100%)",
    }}
  >
    {buildFieldTicks(labels).map((tick, idx) =>
      tick === "hash" ? (
        <div
          key={idx}
          className="flex h-full w-0 shrink-0 flex-col items-center justify-between"
        >
          <div className="h-[2.5svh] w-px bg-foreground opacity-[0.18]" />
          <div className="h-[2.5svh] w-px bg-foreground opacity-[0.18]" />
          <div className="h-[2.5svh] w-px bg-foreground opacity-[0.18]" />
        </div>
      ) : tick === "line" ? (
        <div key={idx} className="h-full w-px shrink-0 bg-foreground opacity-10" />
      ) : (
        <div
          key={idx}
          data-yard={tick.yard === "" ? undefined : ""}
          className="relative h-full w-0 shrink-0"
        >
          <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-foreground opacity-[0.14]" />
          <p className="absolute bottom-[max(13%,calc(50%-23.125*var(--vu)-var(--sig-drop)))] left-1/2 -translate-x-1/2 whitespace-nowrap text-[length:clamp(48px,calc(9*var(--vu)),131px)] font-light leading-none tracking-[0.07em] text-foreground opacity-[0.12] [font-family:var(--font-heading)]">
            {tick.yard}
          </p>
        </div>
      ),
    )}
  </div>
);

const MobileVideoModal = ({
  item,
  onClose,
}: {
  item: GalleryCardItem;
  onClose: () => void;
}) => {
  const {
    videoSrc = "",
    title,
    youtubeId,
    bandcampEmbedUrl,
    playerTitle,
    closeLabel,
    externalUrl,
    externalLabel,
    secondaryUrl,
    secondaryLabel,
  } = item;
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const isIframe = !!(youtubeId || bandcampEmbedUrl);
  const [loading, setLoading] = useState(!isIframe && !!videoSrc);
  const [blocked, setBlocked] = useState(false);

  const playUnmuted = useCallback(() => {
    if (isIframe || !videoSrc) return;
    const el = videoRef.current;
    if (!el) return;
    setBlocked(false);
    el.muted = false;
    el.play().catch(() => {
      setLoading(false);
      setBlocked(true);
    });
  }, [isIframe, videoSrc]);

  useEffect(() => {
    playUnmuted();
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 30);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [playUnmuted, onClose]);

  const resolvedCloseLabel =
    closeLabel ?? (bandcampEmbedUrl ? "Close audio player" : "Close video");
  const frameTitle = playerTitle ?? title;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={frameTitle}
      onClick={onClose}
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center gap-4 overscroll-contain bg-[color-mix(in_srgb,var(--deep)_94%,transparent)] px-4 py-14"
    >
      {bandcampEmbedUrl ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="aspect-[350/470] max-h-[66svh] w-[min(100%,350px,calc(66svh*350/470))] overflow-hidden rounded-xl bg-white shadow-2xl"
        >
          <iframe
            src={bandcampEmbedUrl}
            title={frameTitle}
            className="size-full border-0"
          />
        </div>
      ) : youtubeId ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="aspect-video w-full max-w-4xl overflow-hidden rounded-lg bg-black shadow-2xl"
        >
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            title={frameTitle}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="size-full border-0"
          />
        </div>
      ) : videoSrc ? (
        <video
          ref={videoRef}
          src={resolveMediaSrc(videoSrc)}
          controls
          playsInline
          preload="auto"
          className="max-h-[68svh] w-full max-w-4xl rounded-lg"
          onClick={(e) => e.stopPropagation()}
          onPlaying={() => setLoading(false)}
          onWaiting={() => setLoading(true)}
          onError={() => setLoading(false)}
        />
      ) : null}

      {(externalUrl || secondaryUrl) && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary bg-secondary text-secondary-foreground [&::before]:bg-primary"
            >
              <span className="btn-label">
                {externalLabel ?? (bandcampEmbedUrl ? "Listen on Bandcamp" : "Watch on YouTube")}
              </span>
            </a>
          )}
          {secondaryUrl && (
            <a
              href={secondaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary border border-[color-mix(in_srgb,var(--paper)_28%,transparent)]"
            >
              <span className="btn-label">{secondaryLabel ?? "Listen on Apple Music"}</span>
            </a>
          )}
        </div>
      )}

      {!isIframe && loading && !blocked && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute size-7 animate-spin rounded-full border-2 border-[color-mix(in_srgb,var(--paper)_25%,transparent)] border-t-[var(--paper)]"
        />
      )}
      {!isIframe && blocked && (
        <button
          type="button"
          aria-label="Play video"
          onClick={(e) => {
            e.stopPropagation();
            playUnmuted();
          }}
          className="absolute flex size-14 items-center justify-center rounded-full bg-[var(--paper)] text-[var(--deep)]"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="ml-[3px] size-[18px]">
            <path d="M4 2.2v11.6L13.6 8 4 2.2Z" />
          </svg>
        </button>
      )}
      <button
        ref={closeBtnRef}
        type="button"
        aria-label={resolvedCloseLabel}
        onClick={onClose}
        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center text-[var(--paper)]"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M2 2l10 10M12 2 2 12" />
        </svg>
      </button>
    </div>,
    document.body,
  );
};

const MobileGallery = ({
  title,
  items,
  framed,
  gold = false,
  edge = false,
}: {
  title: string;
  items: GalleryCardItem[];
  framed?: boolean;
  gold?: boolean;
  edge?: boolean;
}) => {
  const renderCard = gold ? renderGoldCard : renderPlainCard;
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "center", containScroll: false });
  const [selected, setSelected] = useState(0);
  const [modalIdx, setModalIdx] = useState<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onSelect = useCallback((api: NonNullable<typeof emblaApi>) => {
    setSelected(api.selectedScrollSnap());
  }, []);
  const activeModalItem = modalIdx === null ? null : items[modalIdx];
  const closeModal = useCallback(() => {
    setModalIdx((prev) => {
      if (prev !== null) {
        const trigger = triggerRefs.current[prev];
        window.setTimeout(() => trigger?.focus({ preventScroll: true }), 20);
      }
      return null;
    });
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect(emblaApi);
    emblaApi.on("select", onSelect).on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect).off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div
      className={cn(
        "relative bg-background pb-[var(--section-space)] pt-[max(var(--section-space),calc(10vw+2.5rem))]",
        edge && "pt-[var(--section-space)]",
      )}
      style={{ "--vu": "min(1vw, 6.3px)" } as CSSProperties}
    >
      <PebbleOverlay src={TEXTURES.grass} tile="170px" base="var(--background)" />
      <FittedSectionHeading
        title={title}
        className={
          edge
            ? "overflow-hidden px-[var(--gutter)] text-[length:min(clamp(3rem,15vw,20rem),var(--fit))]"
            : undefined
        }
        style={{
          backgroundImage: `${textureUrl(TEXTURES.grass)}, linear-gradient(color-mix(in srgb, var(--rich) 60%, var(--foreground)), color-mix(in srgb, var(--rich) 60%, var(--foreground)))`,
          backgroundBlendMode: "soft-light, normal",
          backgroundSize: "170px, 100% 100%",
          ...(edge
            ? ({ "--fit": `${(88 / Math.max(1, title.length * 0.48)).toFixed(2)}vw` } as CSSProperties)
            : {}),
        }}
      />

      <div
        ref={emblaRef}
        className={cn(
          "relative mx-auto mt-[clamp(2rem,9vw,3rem)] w-[var(--container)] cursor-grab overflow-hidden active:cursor-grabbing",
          edge && "w-full",
        )}
      >
        <div className="flex">
          {items.map((item, idx) => (
            <div
              key={idx}
              className={cn(
                "min-w-0 shrink-0 basis-[74%] pr-[4%] transition-opacity duration-300",
                edge && "basis-[68%] px-[2%]",
                idx !== selected && "opacity-50",
              )}
            >
              {framed ? (
                <FramedCard item={item} />
              ) : isPlayableItem(item) ? (
                <button
                  ref={(el) => {
                    triggerRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-label={item.playLabel ?? `Play video: ${item.title}`}
                  onClick={() => setModalIdx(idx)}
                  className="relative block aspect-[1036/1519] w-full cursor-pointer text-left"
                >
                  {renderCard(item)}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-3.5 right-3.5 flex size-[min(56px,14.36vw)] items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--paper)_30%,transparent)] bg-[color-mix(in_srgb,var(--paper)_18%,transparent)] text-[var(--paper)] shadow-[0_4px_14px_rgba(0,0,0,0.28)] backdrop-blur-[14px] backdrop-saturate-[1.3]"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      fill="currentColor"
                      aria-hidden="true"
                      className="ml-[3px] size-[min(18px,4.6vw)]"
                    >
                      <path d="M4 2.2v11.6L13.6 8 4 2.2Z" />
                    </svg>
                  </div>
                </button>
              ) : item.href ? (
                <a
                  href={item.href}
                  aria-label={item.playLabel ?? item.title}
                  className="relative block aspect-[1036/1519] w-full cursor-pointer"
                >
                  {renderCard(item)}
                </a>
              ) : (
                <div className="relative aspect-[1036/1519] w-full">{renderCard(item)}</div>
              )}
              <MobileCardCaption item={item} />
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-[clamp(1.75rem,8vw,2.5rem)] flex items-center justify-center gap-[0.9rem]">
        {items.map((item, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={item.title}
            aria-current={idx === selected}
            onClick={() => emblaApi?.scrollTo(idx)}
            className={cn(
              "h-[0.3rem] rounded-full transition-[width,background-color] duration-300",
              idx === selected ? "w-[1.1rem] bg-foreground" : "w-[0.3rem] bg-foreground/35",
            )}
          />
        ))}
      </div>

      {isPlayableItem(activeModalItem) && activeModalItem && (
        <MobileVideoModal item={activeModalItem} onClose={closeModal} />
      )}
    </div>
  );
};

type OpenPose = {
  s: number;
  ry: number;
  rz: number;
  ty: number;
  fw: number;
  fh: number;
};

const CLOSED_POSE: OpenPose = { s: 1, ry: 0, rz: 0, ty: 0, fw: 1, fh: 1 };

const applyOpenVars = (el: HTMLElement, pose: OpenPose) => {
  el.style.setProperty("--open-scale", String(pose.s));
  el.style.setProperty("--open-ry", String(pose.ry));
  el.style.setProperty("--open-rz", String(pose.rz));
  el.style.setProperty("--open-ty", String(pose.ty));
  el.style.setProperty("--open-fw", String(pose.fw));
  el.style.setProperty("--open-fh", String(pose.fh));
};

const formatTime = (sec: number) =>
  !Number.isFinite(sec) || sec < 0
    ? "0:00"
    : `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

const STOP_PROP_HANDLERS = {
  onClick: (e: React.SyntheticEvent) => e.stopPropagation(),
  onPointerDown: (e: React.SyntheticEvent) => e.stopPropagation(),
  onKeyDown: (e: React.SyntheticEvent) => e.stopPropagation(),
};

const CloseIconSmall = () => (
  <svg
    width="11"
    height="11"
    viewBox="0 0 14 14"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M2 2l10 10M12 2 2 12" />
  </svg>
);

const FlipCardPlayer = ({
  item,
  ratio,
  onClose,
}: {
  item: GalleryCardItem;
  ratio: number;
  onClose: () => void;
}) => {
  const {
    videoSrc = "",
    title,
    youtubeId,
    bandcampEmbedUrl,
    playerTitle,
    closeLabel,
    externalUrl,
    externalLabel,
    secondaryUrl,
    secondaryLabel,
  } = item;
  const videoRef = useRef<HTMLVideoElement>(null);
  const seekRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const isIframe = !!(youtubeId || bandcampEmbedUrl);
  const [ready, setReady] = useState(isIframe || !videoSrc);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 380);
    return () => window.clearTimeout(focusTimer);
  }, []);

  useEffect(() => {
    if (isIframe || !videoSrc) return;
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = false;
    vid.play().catch(() => {
      vid.muted = true;
      vid.play().catch(() => {});
    });
    return () => {
      vid.muted = true;
      vid.pause();
    };
  }, [isIframe, videoSrc]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) vid.play().catch(() => {});
    else vid.pause();
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    if (!vid.muted && vid.paused) vid.play().catch(() => {});
  };

  const seekToClientX = (clientX: number) => {
    const vid = videoRef.current;
    const bar = seekRef.current;
    if (!vid || !bar || !vid.duration) return;
    const rect = bar.getBoundingClientRect();
    if (rect.width) {
      vid.currentTime = clamp((clientX - rect.left) / rect.width) * vid.duration;
    }
  };

  const ctrlBtnCls =
    "flex h-8 w-8 items-center justify-center text-[var(--paper)] transition-opacity hover:opacity-75 [@media(hover:none)]:h-11 [@media(hover:none)]:w-11";

  const resolvedCloseLabel =
    closeLabel ?? (bandcampEmbedUrl ? "Close audio player" : "Close video");
  const frameTitle = playerTitle ?? title;

  return (
    <div
      data-moment-player
      className="absolute inset-0 isolate overflow-hidden bg-deep"
      style={{
        transform: "rotateY(180deg)",
        opacity: "clamp(0, calc(var(--open-ry, 0) - 90), 1)",
        borderRadius: "calc(16px / var(--open-scale, 1))",
        clipPath: "inset(0 round calc(16px / var(--open-scale, 1)))",
      }}
    >
      {!ready && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 flex items-center justify-center bg-deep"
        >
          <div
            className="animate-spin rounded-full border-solid border-[color-mix(in_srgb,var(--paper)_25%,transparent)] border-t-[var(--paper)]"
            style={{
              width: "calc(28px / var(--open-scale, 1))",
              height: "calc(28px / var(--open-scale, 1))",
              borderWidth: "calc(2px / var(--open-scale, 1))",
            }}
          />
        </div>
      )}

      {bandcampEmbedUrl ? (
        <div
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute left-0 top-0 flex flex-col overflow-hidden bg-[#14110c]"
          style={{
            width: "calc(100% * var(--open-scale, 1))",
            height: "calc(100% * var(--open-scale, 1))",
            transform: "scale(calc(1 / var(--open-scale, 1)))",
            transformOrigin: "top left",
          }}
        >
          <div className="flex shrink-0 items-center justify-between border-b border-[color-mix(in_srgb,var(--paper)_14%,transparent)] px-3 py-1.5">
            <span className="truncate pr-2 font-mono text-[length:0.6875rem] uppercase tracking-[0.14em] text-[var(--paper)]/85">
              {title}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              aria-label={resolvedCloseLabel}
              onClick={onClose}
              className={ctrlBtnCls}
            >
              <CloseIconSmall />
            </button>
          </div>
          <div className="relative min-h-0 flex-1 bg-white">
            <iframe
              src={bandcampEmbedUrl}
              title={frameTitle}
              className="size-full border-0"
            />
          </div>
          {(externalUrl || secondaryUrl) && (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[color-mix(in_srgb,var(--paper)_14%,transparent)] px-3 py-2">
              {externalUrl && (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[length:0.65rem] uppercase tracking-[0.13em] text-[var(--tint-1)] underline underline-offset-4 transition-opacity hover:opacity-80"
                >
                  {externalLabel ?? "Listen on Bandcamp"}
                </a>
              )}
              {secondaryUrl && (
                <a
                  href={secondaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[length:0.65rem] uppercase tracking-[0.13em] text-[var(--paper)]/85 underline underline-offset-4 transition-opacity hover:opacity-80"
                >
                  {secondaryLabel ?? "Listen on Apple Music"}
                </a>
              )}
            </div>
          )}
        </div>
      ) : (
        <div
          className="absolute left-1/2 top-1/2 overflow-hidden"
          style={{
            width: `calc(100% / ${ratio} * var(--open-fh, 1) / var(--open-fw, 1))`,
            height: `calc(100% * ${ratio} * var(--open-fw, 1) / var(--open-fh, 1))`,
            transform: "translate(-50%, -50%) rotateZ(90deg)",
          }}
        >
          {youtubeId ? (
            <div
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className="relative size-full bg-black"
            >
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                title={frameTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="size-full border-0"
              />
              <div
                className="absolute left-0 top-0 z-10 flex items-center justify-between bg-[linear-gradient(to_bottom,rgb(0_0_0/0.74)_0%,rgb(0_0_0/0.3)_60%,transparent_100%)] px-3 pb-5 pt-1.5 opacity-95 transition-opacity duration-200 hover:opacity-100 focus-within:opacity-100"
                style={{
                  width: "calc(100% * var(--open-scale, 1))",
                  transform: "scale(calc(1 / var(--open-scale, 1)))",
                  transformOrigin: "top left",
                }}
              >
                {externalUrl ? (
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[length:0.6875rem] uppercase tracking-[0.14em] text-[var(--paper)] underline underline-offset-4 transition-opacity hover:opacity-80"
                  >
                    {externalLabel ?? "Watch on YouTube"}
                  </a>
                ) : (
                  <span />
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  aria-label={resolvedCloseLabel}
                  onClick={onClose}
                  className={ctrlBtnCls}
                >
                  <CloseIconSmall />
                </button>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                src={resolveMediaSrc(videoSrc)}
                aria-label={title}
                className="size-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                onPlaying={() => setReady(true)}
                onWaiting={() => setReady(false)}
                onError={() => setReady(true)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
              />

              <div
                {...STOP_PROP_HANDLERS}
                className="absolute left-0 top-0 z-10 flex justify-end bg-[linear-gradient(to_bottom,rgb(0_0_0/0.6)_0%,rgb(0_0_0/0.25)_55%,transparent_100%)] px-2 pb-6 pt-1.5 opacity-0 transition-opacity duration-200 focus-within:opacity-100 group-hover/card:opacity-100 [@media(hover:none)]:opacity-100"
                style={{
                  width: "calc(100% * var(--open-scale, 1))",
                  transform: "scale(calc(1 / var(--open-scale, 1)))",
                  transformOrigin: "top left",
                }}
              >
                <button
                  ref={closeBtnRef}
                  type="button"
                  aria-label={resolvedCloseLabel}
                  onClick={onClose}
                  className={ctrlBtnCls}
                >
                  <CloseIconSmall />
                </button>
              </div>

              <div
                {...STOP_PROP_HANDLERS}
                className="absolute bottom-0 left-0 z-10 flex flex-col bg-[linear-gradient(to_top,rgb(0_0_0/0.7)_0%,rgb(0_0_0/0.35)_55%,transparent_100%)] px-3 pb-1.5 pt-8 opacity-0 transition-opacity duration-200 focus-within:opacity-100 group-hover/card:opacity-100 [@media(hover:none)]:opacity-100"
                style={{
                  width: "calc(100% * var(--open-scale, 1))",
                  transform: "scale(calc(1 / var(--open-scale, 1)))",
                  transformOrigin: "bottom left",
                }}
              >
                <div
                  ref={seekRef}
                  role="slider"
                  aria-label="Seek"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(duration)}
                  aria-valuenow={Math.round(currentTime)}
                  aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
                  tabIndex={0}
                  className="group flex h-4 w-full cursor-pointer items-center [@media(hover:none)]:h-7"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    seekToClientX(e.clientX);
                  }}
                  onPointerMove={(e) => {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      seekToClientX(e.clientX);
                    }
                  }}
                  onKeyDown={(e) => {
                    const vid = videoRef.current;
                    if (!vid || !vid.duration) return;
                    if (e.key === "ArrowRight") {
                      vid.currentTime = Math.min(vid.duration, vid.currentTime + 5);
                    } else if (e.key === "ArrowLeft") {
                      vid.currentTime = Math.max(0, vid.currentTime - 5);
                    }
                  }}
                >
                  <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--paper)_25%,transparent)] transition-[height] duration-150 group-hover:h-[3px]">
                    <div
                      className="absolute inset-y-0 left-0 bg-[var(--tint-1)]"
                      style={{ width: `${duration ? (100 * currentTime) / duration : 0}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      aria-label={playing ? "Pause" : "Play"}
                      onClick={togglePlay}
                      className={ctrlBtnCls}
                    >
                      {playing ? (
                        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                          <rect x="2.5" y="1.5" width="4" height="13" />
                          <rect x="9.5" y="1.5" width="4" height="13" />
                        </svg>
                      ) : (
                        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                          <path d="M3 1.5v13l11-6.5L3 1.5Z" />
                        </svg>
                      )}
                    </button>

                    <button
                      type="button"
                      aria-label={muted ? "Unmute" : "Mute"}
                      onClick={toggleMute}
                      className={ctrlBtnCls}
                    >
                      <svg
                        width="14"
                        height="12"
                        viewBox="0 0 18 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                      >
                        <path d="M9 3 5.5 6H2.5v4h3L9 13V3Z" fill="currentColor" stroke="none" />
                        {muted ? (
                          <path d="m12 6 4 4m0-4-4 4" strokeLinecap="round" />
                        ) : (
                          <path
                            d="M11.5 5.5a3.5 3.5 0 0 1 0 5M13.5 3.5a6.2 6.2 0 0 1 0 9"
                            strokeLinecap="round"
                          />
                        )}
                      </svg>
                    </button>

                    <p className="select-none pl-1 font-mono text-[length:0.6875rem] tabular-nums tracking-[0.12em] text-[color-mix(in_srgb,var(--paper)_75%,transparent)]">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </p>
                  </div>

                  <button type="button" aria-label={resolvedCloseLabel} onClick={onClose} className={ctrlBtnCls}>
                    <CloseIconSmall />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

const DesktopGallery = ({
  title,
  items,
  framed,
  gold = false,
  scopeWipe = false,
  syncYears = false,
  fieldLabels,
  heroCardAriaLabel,
  heroCardTargetIndex = 0,
  heroCardImageSrc,
}: {
  title: string;
  items: GalleryCardItem[];
  framed?: boolean;
  gold?: boolean;
  scopeWipe?: boolean;
  syncYears?: boolean;
  fieldLabels: (number | string)[];
  heroCardAriaLabel?: string;
  heroCardTargetIndex?: number;
  heroCardImageSrc?: string;
}) => {
  const renderCard = gold ? renderGoldCard : renderPlainCard;
  const outerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const yardRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const fogRef = useRef<HTMLDivElement>(null);
  const proxyOuterRef = useRef<HTMLDivElement>(null);
  const proxyInnerRef = useRef<HTMLDivElement>(null);
  const proxyHeroFrontRef = useRef<HTMLDivElement>(null);

  const reducedMotion = !!useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const openIndexRef = useRef<number | null>(null);
  const openPoseRef = useRef<OpenPose>(CLOSED_POSE);
  const openAnimRef = useRef<{ stop: () => void } | null>(null);
  const scrollMetricsRef = useRef<{
    top: number;
    travel: number;
    from: number;
    to: number;
    boxes: { left: number; top: number; width: number; height: number }[];
  }>({ top: 0, travel: 1, from: 0, to: 0, boxes: [] });

  const getCardEl = (idx: number) =>
    (trackRef.current?.children[idx] as HTMLElement | undefined) ?? null;

  const animatePose = (
    el: HTMLElement,
    target: OpenPose,
    dur: number,
    ease: [number, number, number, number],
    onDone?: () => void,
  ) => {
    openAnimRef.current?.stop();
    const startPose = { ...openPoseRef.current };
    openAnimRef.current = animate(0, 1, {
      duration: reducedMotion ? 0 : dur,
      ease,
      onUpdate: (p) => {
        const next: OpenPose = {
          s: startPose.s + (target.s - startPose.s) * p,
          ry: startPose.ry + (target.ry - startPose.ry) * p,
          rz: startPose.rz + (target.rz - startPose.rz) * p,
          ty: startPose.ty + (target.ty - startPose.ty) * p,
          fw: startPose.fw + (target.fw - startPose.fw) * p,
          fh: startPose.fh + (target.fh - startPose.fh) * p,
        };
        openPoseRef.current = next;
        applyOpenVars(el, next);
      },
      onComplete: onDone,
    });
  };

  const setCardOpenDOM = (el: HTMLElement | null, isOpen: boolean) => {
    const track = trackRef.current;
    if (track) {
      track.style.zIndex = isOpen ? "60" : "";
      Array.from(track.children).forEach((child, idx) => {
        const htmlChild = child as HTMLElement;
        htmlChild.style.transform =
          !isOpen || htmlChild === el
            ? ""
            : `translateX(calc(${idx < Number(openIndexRef.current) ? -15 : 15} * min(100vw, 1728px) / 100))`;
      });
    }
    if (!el) return;
    el.style.zIndex = isOpen ? "50" : "";
    el.style.position = isOpen ? "relative" : "";
    const box = el.querySelector<HTMLElement>("[data-card-box]");
    if (box) box.style.animationPlayState = isOpen ? "paused" : "";
    const caption = el.querySelector<HTMLElement>("[data-card-title]");
    if (caption) caption.style.opacity = isOpen ? "0" : "";
  };

  const closeCard = () => {
    const idx = openIndexRef.current;
    if (idx === null) return;
    const el = getCardEl(idx);
    const done = () => {
      setCardOpenDOM(el, false);
      openIndexRef.current = null;
      setOpenIndex(null);
      el?.querySelector<HTMLElement>("[data-card-box]")?.focus({ preventScroll: true });
    };
    if (el) {
      animatePose(el, CLOSED_POSE, 0.5, [0.55, 0, 1, 0.45], done);
    } else {
      done();
    }
  };

  const openCard = (idx: number) => {
    const el = getCardEl(idx);
    const box = el?.querySelector<HTMLElement>("[data-card-box]");
    if (!el || !box) return;

    if (openIndexRef.current !== null && openIndexRef.current !== idx) {
      const prevEl = getCardEl(openIndexRef.current);
      if (prevEl) {
        applyOpenVars(prevEl, CLOSED_POSE);
        setCardOpenDOM(prevEl, false);
      }
      openPoseRef.current = CLOSED_POSE;
    }

    openIndexRef.current = idx;
    setOpenIndex(idx);
    ["--tz", "--rx", "--ry-pos", "--ry-cursor", "--rz"].forEach((v) =>
      el.style.setProperty(v, v === "--tz" ? "0px" : "0deg"),
    );
    el.style.setProperty("--scale", "1");
    el.style.setProperty("--hover", "0");
    setCardOpenDOM(el, true);

    const rect = box.getBoundingClientRect();
    const w = box.offsetWidth || 1;
    const h = box.offsetHeight || 1;
    const isBandcamp = !!items[idx]?.bandcampEmbedUrl;
    const vw = Math.min(window.innerWidth, MAX_VIEWPORT_W);

    if (isBandcamp) {
      const targetRatio = 356 / 548;
      const boxRatio = w / h;
      const ratioScale = targetRatio / boxRatio;
      const fw = ratioScale <= 1 ? ratioScale : 1;
      const fh = ratioScale <= 1 ? 1 : 1 / ratioScale;
      animatePose(
        el,
        {
          s: Math.min(368 / (w * fw), (0.82 * window.innerHeight) / (h * fh)),
          ry: 180,
          rz: 0,
          ty: window.innerHeight / 2 - (rect.top + rect.height / 2),
          fw,
          fh,
        },
        0.75,
        [0.45, 0, 0.55, 1],
      );
    } else {
      const aspectFit = (16 / 9) * (w / h);
      const fw = aspectFit >= 1 ? 1 / aspectFit : 1;
      const fh = aspectFit >= 1 ? 1 : aspectFit;

      animatePose(
        el,
        {
          s: Math.min((0.7 * vw) / (h * fh), (0.74 * window.innerHeight) / (w * fw)),
          ry: 180,
          rz: 90,
          ty: window.innerHeight / 2 - (rect.top + rect.height / 2),
          fw,
          fh,
        },
        0.75,
        [0.45, 0, 0.55, 1],
      );
    }

    const metrics = scrollMetricsRef.current;
    const cardBox = metrics.boxes[idx];
    if (cardBox && metrics.to !== metrics.from) {
      const targetProgress = clamp(
        (window.innerWidth / 2 - cardBox.left - cardBox.width / 2 - metrics.from) /
          (metrics.to - metrics.from),
      );
      window.scrollTo({
        top: metrics.top + targetProgress * metrics.travel,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  };

  const openCardRef = useRef(openCard);
  useEffect(() => {
    openCardRef.current = openCard;
  });

  useEffect(() => {
    const heroCard = document.querySelector<HTMLElement>("[data-hero-card]");
    const targetIdx = Math.min(Math.max(0, heroCardTargetIndex), Math.max(0, items.length - 1));
    const targetItem = items[targetIdx];
    if (!heroCard || heroCard.querySelector("[data-hero-inline-player]") || framed || !isPlayableItem(targetItem)) return;
    let scrollAnim: { stop: () => void } | null = null;
    let timer = 0;

    const triggerFromHero = () => {
      const metrics = scrollMetricsRef.current;
      const cardBox = metrics.boxes[targetIdx];
      let targetProgress = FLIGHT_START + FLIGHT_SPAN + 0.01;
      if (cardBox && metrics.to !== metrics.from) {
        targetProgress = Math.max(
          targetProgress,
          clamp(
            (window.innerWidth / 2 - cardBox.left - cardBox.width / 2 - metrics.from) /
              (metrics.to - metrics.from),
          ),
        );
      }
      const targetY = metrics.top + metrics.travel * targetProgress;
      const startY = window.scrollY;
      scrollAnim?.stop();
      scrollAnim = animate(startY, targetY, {
        duration: reducedMotion ? 0 : Math.min(2.4, 0.6 + Math.abs(targetY - startY) / 1100),
        ease: [0.65, 0, 0.35, 1],
        onUpdate: (y) => window.scrollTo(0, y),
        onComplete: () => {
          timer = window.setTimeout(() => openCardRef.current(targetIdx), 120);
        },
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerFromHero();
      }
    };

    heroCard.setAttribute("role", "button");
    heroCard.setAttribute("tabindex", "0");
    heroCard.setAttribute(
      "aria-label",
      heroCardAriaLabel ?? targetItem.playLabel ?? targetItem.title,
    );
    heroCard.style.cursor = "pointer";
    heroCard.addEventListener("click", triggerFromHero);
    heroCard.addEventListener("keydown", onKeyDown);

    return () => {
      scrollAnim?.stop();
      window.clearTimeout(timer);
      heroCard.removeEventListener("click", triggerFromHero);
      heroCard.removeEventListener("keydown", onKeyDown);
      ["role", "tabindex", "aria-label"].forEach((attr) => heroCard.removeAttribute(attr));
      heroCard.style.cursor = "";
    };
  }, [framed, items, reducedMotion, heroCardAriaLabel, heroCardTargetIndex]);

  useEffect(() => {
    if (openIndex === null) return;
    let accumScroll = 0;
    let lastTouchY: number | null = null;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCard();
    };
    const onPointerDown = (e: PointerEvent) => {
      const el = getCardEl(openIndex);
      if (!(el && e.target instanceof Node && el.contains(e.target))) {
        closeCard();
      }
    };
    const onWheel = (e: WheelEvent) => {
      accumScroll += Math.abs(e.deltaY);
      if (accumScroll > 170) closeCard();
    };
    const onTouchStart = (e: TouchEvent) => {
      lastTouchY = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY;
      if (y != null && lastTouchY != null) {
        accumScroll += Math.abs(y - lastTouchY);
        lastTouchY = y;
        if (accumScroll > 170) closeCard();
      }
    };

    const timer = window.setTimeout(() => {
      window.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("wheel", onWheel, { passive: true });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
    }, 900);

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [openIndex]);

  useEffect(() => {
    const outer = outerRef.current;
    const sticky = stickyRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    const yard = yardRef.current;
    const head = headRef.current;
    const light = lightRef.current;
    const fog = fogRef.current;
    const proxyOuter = proxyOuterRef.current;
    const proxyInner = proxyInnerRef.current;
    if (
      !outer ||
      !sticky ||
      !stage ||
      !track ||
      !yard ||
      !head ||
      !light ||
      !fog ||
      !proxyOuter ||
      !proxyInner
    ) {
      return;
    }

    const html = document.documentElement;
    const cardNodes = Array.from(track.children) as HTMLElement[];
    const firstBox = cardNodes[0]?.querySelector<HTMLElement>("[data-card-box]") ?? null;
    let heroCard = document.querySelector<HTMLElement>("[data-hero-card]");
    let pointerX = -1;
    let pointerY = -1;
    let raf = 0;
    let boxes: { left: number; top: number; width: number; height: number }[] = [];
    let trackW = 0;
    let viewH = 0;
    let outerH = 0;
    let firstW = 0;
    let firstH = 0;
    let yardSync: { c0: number; k: number; l0: number } | null = null;
    const cache = new Map<string, string>();

    const applyCached = (key: string, fn: (val: string) => void, val: string) => {
      if (cache.get(key) !== val) {
        cache.set(key, val);
        fn(val);
      }
    };
    const setVar = (el: HTMLElement, key: string, prop: string, val: string) =>
      applyCached(key, (v) => el.style.setProperty(prop, v), val);

    const measure = () => {
      track.style.transform = "none";
      cache.delete("track");
      const trackRect = track.getBoundingClientRect();
      const stickyTop = sticky.getBoundingClientRect().top;

      boxes = cardNodes.map((node) => {
        const box = node.querySelector<HTMLElement>("[data-card-box]");
        const rect = box ? box.getBoundingClientRect() : trackRect;
        return {
          left: rect.left - trackRect.left,
          top: rect.top - stickyTop,
          width: rect.width,
          height: rect.height,
        };
      });

      trackW = track.scrollWidth;
      viewH = sticky.offsetHeight || window.innerHeight;
      outerH = outer.offsetHeight;
      firstW = firstBox?.offsetWidth ?? 0;
      firstH = firstBox?.offsetHeight ?? 0;

      if (syncYears && boxes.length > 1) {
        const firstCenter = boxes[0].left + boxes[0].width / 2;
        const lastCenter = boxes[boxes.length - 1].left + boxes[boxes.length - 1].width / 2;
        const tickCount = yard.children.length;
        const stepSpan = (YEAR_SYNC_RATIO * (lastCenter - firstCenter)) / (boxes.length - 1);
        yard.style.width = `${
          (stepSpan * (tickCount - 1)) / (HASH_PATTERN.length + 1) + 0.04 * window.innerWidth
        }px`;
        const yardMarkers = Array.from(yard.querySelectorAll<HTMLElement>("[data-yard]"));
        const l0 = yardMarkers[0]?.offsetLeft ?? 0;
        yardSync = {
          c0: firstCenter,
          k: ((yardMarkers[yardMarkers.length - 1]?.offsetLeft ?? l0) - l0) / (lastCenter - firstCenter),
          l0,
        };
      }
    };

    const update = () => {
      raf = 0;
      const vw = window.innerWidth;
      const outerTop = outer.getBoundingClientRect().top;
      if (!heroCard || !heroCard.isConnected) {
        heroCard = document.querySelector<HTMLElement>("[data-hero-card]");
      }
      const heroRect = heroCard && !reducedMotion ? heroCard.getBoundingClientRect() : null;
      const travel = Math.max(1, outerH - viewH);
      const progress = clamp(-outerTop / travel);
      const stickyOffset = outerTop > 0 ? outerTop : outerTop < -travel ? outerTop + travel : 0;
      const wipe = clamp(progress / WIPE_SPAN);
      const cappedW = Math.min(vw, MAX_VIEWPORT_W);
      const sidePad = (vw - cappedW) / 2;
      const startX = sidePad + cappedW;
      const endX = sidePad - trackW - 0.5 * cappedW;
      const trackX = startX + (endX - startX) * progress;

      scrollMetricsRef.current = {
        top: window.scrollY + outerTop,
        travel,
        from: startX,
        to: endX,
        boxes,
      };

      const heroSection = heroCard?.closest("section") as HTMLElement | null;
      applyCached(
        "wipe",
        (v) => ((scopeWipe && heroSection) || html).style.setProperty("--jj-wipe", v),
        wipe.toFixed(3),
      );
      if (heroSection) {
        applyCached("heroHide", (v) => (heroSection.style.position = v), wipe >= 1 ? "relative" : "");
      }
      applyCached(
        "clip",
        (v) => (stage.style.clipPath = v),
        wipe >= 1
          ? "none"
          : `polygon(0 ${(viewH * (1 - 1.2 * wipe)).toFixed(1)}px, 100% ${(viewH * (1 - 1.8 * wipe)).toFixed(1)}px, 100% 100%, 0 100%)`,
      );
      applyCached("track", (v) => (track.style.transform = v), `translate3d(${trackX.toFixed(1)}px,0,0)`);
      applyCached(
        "yard",
        (v) => (yard.style.transform = v),
        `translate3d(${(
          yardSync
            ? vw / 2 - yardSync.l0 - yardSync.k * (vw / 2 - yardSync.c0 - trackX)
            : -0.45 * (trackW + 1.5 * cappedW) * progress
        ).toFixed(1)}px,0,0)`,
      );
      applyCached(
        "light",
        (v) => (light.style.opacity = v),
        (0.55 * wipe * (1 - normRange(progress, LIGHT_FADE_RANGE))).toFixed(3),
      );

      const headOpacity = (1 - normRange(progress, HEAD_FADE_RANGE)).toFixed(3);
      applyCached("head", (v) => (head.style.opacity = v), headOpacity);
      applyCached("yardFade", (v) => (yard.style.opacity = v), headOpacity);
      applyCached("fog", (v) => (fog.style.opacity = v), normRange(progress, FOG_FADE_RANGE).toFixed(3));

      const poses: {
        ryPos: number;
        rz: number;
        ryCursor: number;
        rx: number;
        scale: number;
        tz: number;
      }[] = [];

      if (!reducedMotion) {
        cardNodes.forEach((node, idx) => {
          const box = boxes[idx];
          if (!box) return;
          if (idx === openIndexRef.current) {
            ["mxf", "ry", "rz", "hover", "ryc", "rx", "scale", "tz"].forEach((k) =>
              cache.delete(`${idx}${k}`),
            );
            return;
          }
          const left = trackX + box.left;
          if (left + box.width < -80 || left > vw + 80) return;

          const top = stickyOffset + box.top;
          const cx = left + box.width / 2;
          const cy = top + box.height / 2;
          const normX = clamp(((cx - sidePad) / cappedW - 0.5) * 2, -1, 1);
          const centerProximity = 1 - Math.abs(normX);
          let hover = 0;
          let relY = 0;
          let relX = 0;

          if (pointerX >= 0) {
            const lx = (pointerX - left) / box.width;
            const ly = (pointerY - top) / box.height;
            hover = clamp(
              1 -
                Math.hypot(lx < 0 ? -lx : lx > 1 ? lx - 1 : 0, ly < 0 ? -ly : ly > 1 ? ly - 1 : 0) /
                  0.6,
            );
            setVar(node, `${idx}mxf`, "--mxf", clamp(lx).toFixed(3));
            if (gold) setVar(node, `${idx}myf`, "--myf", clamp(ly).toFixed(3));
            relY = clamp((pointerY - cy) / (viewH / 2), -1, 1);
            relX = clamp((pointerX - cx) / (vw / 2), -1, 1);
          }

          const cursorWeight = 0.35 + 0.65 * hover;
          const pose = {
            ryPos: normX * (20 + ((7 * idx) % 3) * 6),
            rz: 3.5 * normX + 2.4 * (idx % 2 === 0 ? 1 : -1) * centerProximity,
            ryCursor: 13 * relX * cursorWeight,
            rx: -9 * relY * cursorWeight,
            scale: (0.94 + 0.1 * centerProximity) * (1 + 0.05 * hover),
            tz: 34 * centerProximity + 46 * hover,
          };
          poses[idx] = pose;

          setVar(node, `${idx}ry`, "--ry-pos", `${pose.ryPos.toFixed(2)}deg`);
          setVar(node, `${idx}rz`, "--rz", `${pose.rz.toFixed(2)}deg`);
          setVar(node, `${idx}hover`, "--hover", hover.toFixed(3));
          setVar(node, `${idx}ryc`, "--ry-cursor", `${pose.ryCursor.toFixed(2)}deg`);
          setVar(node, `${idx}rx`, "--rx", `${pose.rx.toFixed(2)}deg`);
          setVar(node, `${idx}scale`, "--scale", pose.scale.toFixed(4));
          setVar(node, `${idx}tz`, "--tz", `${pose.tz.toFixed(1)}px`);
        });
      }

      const flightRaw = clamp((progress - FLIGHT_START) / FLIGHT_SPAN);
      const targetBox = boxes[0];
      if (!heroCard || !firstBox || !heroRect || !heroRect.width || !targetBox || !firstW || !firstH) {
        applyCached("proxyVis", (v) => (proxyOuter.style.visibility = v), "hidden");
        if (firstBox) applyCached("boxVis", (v) => (firstBox.style.visibility = v), "");
        if (heroCard) applyCached("heroVis", (v) => (heroCard!.style.visibility = v), "");
        return;
      }

      if (flightRaw <= 0 || flightRaw >= 1) {
        applyCached("proxyVis", (v) => (proxyOuter.style.visibility = v), "hidden");
        applyCached(
          "heroVis",
          (v) => (heroCard!.style.visibility = v),
          flightRaw >= 1 ? "hidden" : "",
        );
        applyCached(
          "boxVis",
          (v) => (firstBox.style.visibility = v),
          flightRaw >= 1 ? "" : "hidden",
        );
        return;
      }

      const flight = easeInOutQuad(flightRaw);
      const destLeft = trackX + targetBox.left;
      const curLeft = heroRect.left + (destLeft - heroRect.left) * flight;
      const curTop = heroRect.top + (stickyOffset + targetBox.top - heroRect.top) * flight;
      const curW = heroRect.width + (targetBox.width - heroRect.width) * flight;
      const curH = heroRect.height + (targetBox.height - heroRect.height) * flight;

      applyCached("heroVis", (v) => (heroCard!.style.visibility = v), "hidden");
      applyCached("boxVis", (v) => (firstBox.style.visibility = v), "hidden");
      applyCached("proxyVis", (v) => (proxyOuter.style.visibility = v), "visible");
      applyCached("proxyW", (v) => (proxyOuter.style.width = v), `${firstW}px`);
      applyCached("proxyH", (v) => (proxyOuter.style.height = v), `${firstH}px`);
      proxyOuter.style.transform = `translate(${(curLeft + (curW - firstW) / 2).toFixed(1)}px, ${(
        curTop -
        stickyOffset +
        (curH - firstH) / 2
      ).toFixed(1)}px)`;

      const sx = curW / firstW;
      const sy = curH / firstH;
      const p0 = poses[0] ?? {
        ryPos: 0,
        rz: 0,
        ryCursor: 0,
        rx: 0,
        scale: 1,
        tz: 0,
      };
      proxyInner.style.transform = `translateZ(${(p0.tz * flight).toFixed(1)}px) scale3d(${sx}, ${sy}, ${
        (sx + sy) / 2
      }) rotateX(${(p0.rx * flight).toFixed(2)}deg) rotateY(${(
        360 * flight +
        (p0.ryPos + p0.ryCursor) * flight
      ).toFixed(2)}deg) rotateZ(${(p0.rz * flight).toFixed(2)}deg) scale(${
        1 + (p0.scale - 1) * flight
      })`;
      if (proxyHeroFrontRef.current) {
        applyCached(
          "proxyHeroFace",
          (v) => (proxyHeroFrontRef.current!.style.opacity = v),
          flight < 0.36 ? "1" : "0",
        );
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      schedule();
    };
    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      const rect = outer.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) schedule();
    };

    measure();
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const ro = new ResizeObserver(remeasure);
    ro.observe(track);
    document.fonts?.ready.then(remeasure);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("pointermove", onPointerMove);
      ro.disconnect();
      html.style.removeProperty("--jj-wipe");
      if (scopeWipe) {
        (heroCard?.closest("section") as HTMLElement | null)?.style.removeProperty("--jj-wipe");
      }
      const heroSec = heroCard?.closest("section") as HTMLElement | null;
      if (heroSec) heroSec.style.position = "";
      if (heroCard) heroCard.style.visibility = "";
      if (firstBox) firstBox.style.visibility = "";
    };
  }, [reducedMotion, items.length, gold, scopeWipe, syncYears]);

  const firstItem = items[0];

  return (
    <div
      ref={outerRef}
      className="relative -mt-[100svh]"
      style={
        {
          height: `calc(150svh * ${Math.max(5, items.length)})`,
          "--vu": "min(1vw, calc(1.8 * max(1svh, 7px)))",
          "--sig-drop": "max(0px, calc((100svh - 62.5 * var(--vu)) / 4))",
        } as CSSProperties
      }
    >
      <div ref={stickyRef} className="pointer-events-none sticky top-0 h-svh w-full overflow-clip">
        <div
          ref={stageRef}
          className="pointer-events-auto absolute inset-0 overflow-hidden bg-background"
          style={{ isolation: "isolate" }}
        >
          <div ref={fogRef} aria-hidden="true" className="absolute inset-0 bg-[var(--fog)] opacity-0" />
          <div
            ref={headRef}
            className="pointer-events-none absolute inset-x-0 top-0 z-[5] overflow-hidden pt-[1.5svh]"
          >
            <FittedSectionHeading title={title} />
          </div>
          <PebbleOverlay src={TEXTURES.grass} tile="170px" className="z-[8]" />
          <YardLineField
            count={Math.max(5, items.length)}
            lineRef={yardRef}
            labels={fieldLabels}
          />
          <div
            ref={lightRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[25] opacity-0 mix-blend-soft-light"
            style={{
              backgroundImage: textureUrl(TEXTURES.light03),
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          />

          <div
            ref={trackRef}
            className="absolute inset-y-0 left-0 z-30 flex select-none items-center gap-[calc(16*min(100vw,1728px)/100)] pl-[calc(14*min(100vw,1728px)/100)] pr-[calc(8*min(100vw,1728px)/100)] pt-[calc(2*var(--sig-drop))] will-change-transform"
            style={{ perspective: "1200px" }}
          >
            {items.map((item, idx) => {
              const interactive = !framed && isPlayableItem(item);
              const linkHref = !framed && !interactive ? item.href : undefined;
              const CardBoxTag = linkHref ? "a" : "div";
              return (
                <div
                  key={idx}
                  className="flex w-[min(calc(24*min(1vw,1.6svh)),28svh)] shrink-0 flex-col items-center xl:w-[calc(16*var(--vu))]"
                  style={{ transition: "transform 0.55s cubic-bezier(0.22,1,0.36,1)" }}
                >
                  <div
                    className="flex w-full flex-col items-center"
                    style={{
                      transform: `translateY(calc(${
                        Y_OFFSETS[idx % Y_OFFSETS.length]
                      } * min(1svh, var(--vu) * 0.625)))`,
                    }}
                  >
                    <CardBoxTag
                      {...(linkHref ? { href: linkHref } : {})}
                      data-card-box
                      role={interactive ? "button" : linkHref ? undefined : "img"}
                      tabIndex={interactive ? 0 : undefined}
                      aria-label={
                        interactive
                          ? openIndex === idx
                            ? item.title
                            : (item.playLabel ?? `${item.title}, play video`)
                          : linkHref
                            ? (item.playLabel ?? item.title)
                            : (item.imageAlt ?? item.title)
                      }
                      onClick={interactive ? () => (openIndex === idx ? undefined : openCard(idx)) : undefined}
                      onKeyDown={
                        interactive
                          ? (e) => {
                              if ((e.key === "Enter" || e.key === " ") && openIndex !== idx) {
                                e.preventDefault();
                                openCard(idx);
                              }
                            }
                          : undefined
                      }
                      className={cn(
                        "group/card relative block w-full outline-none",
                        framed ? "" : "aspect-[1036/1519]",
                        (interactive || !!linkHref) && "cursor-pointer",
                        !reducedMotion && "[animation:jj-card-float_7s_ease-in-out_infinite]",
                      )}
                      style={{
                        perspective: "1500px",
                        animationDelay: `${-1.27 * idx}s`,
                        animationDuration: `${6.4 + (idx % 3) * 1.1}s`,
                      }}
                    >
                      <div
                        className={cn(
                          framed
                            ? "relative"
                            : "absolute left-1/2 top-1/2 h-[calc(100%*var(--open-fh,1))] w-[calc(100%*var(--open-fw,1))]",
                          "rounded-[4%]",
                        )}
                        style={{
                          transform: framed
                            ? "translateZ(var(--tz, 0px)) rotateX(var(--rx, 0deg)) rotateY(calc(var(--ry-pos, 0deg) + var(--ry-cursor, 0deg))) rotateZ(var(--rz, 0deg)) scale(var(--scale, 1))"
                            : "translate(-50%, -50%) translateY(calc(var(--open-ty, 0) * 1px)) scale(var(--open-scale, 1)) rotateY(calc(var(--open-ry, 0) * 1deg)) rotateZ(calc(var(--open-rz, 0) * 1deg)) translateZ(var(--tz, 0px)) rotateX(var(--rx, 0deg)) rotateY(calc(var(--ry-pos, 0deg) + var(--ry-cursor, 0deg))) rotateZ(var(--rz, 0deg)) scale(var(--scale, 1))",
                          transformStyle: "preserve-3d",
                          transition: "transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
                          willChange: "transform",
                          filter: CARD_DROP_SHADOW,
                        }}
                      >
                        {framed ? (
                          <FramedCard item={item} />
                        ) : (
                          <>
                            <div
                              className="absolute inset-0 rounded-[4%]"
                              style={{
                                backfaceVisibility: "hidden",
                                opacity: "clamp(0, calc(90 - var(--open-ry, 0)), 1)",
                              }}
                            >
                              {renderCard(item)}
                              {interactive && (
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--paper)_34%,transparent)] bg-[color-mix(in_srgb,var(--deep)_52%,transparent)] text-[var(--paper)] opacity-85 shadow-[0_4px_14px_rgba(0,0,0,0.35)] backdrop-blur-[12px] transition-opacity duration-200 group-hover/card:opacity-100"
                                >
                                  <svg
                                    viewBox="0 0 16 16"
                                    fill="currentColor"
                                    aria-hidden="true"
                                    className="ml-[2px] size-3.5"
                                  >
                                    <path d="M4 2.2v11.6L13.6 8 4 2.2Z" />
                                  </svg>
                                </div>
                              )}
                            </div>
                            {openIndex === idx && isPlayableItem(item) && (
                              <FlipCardPlayer
                                item={item}
                                ratio={1036 / 1519}
                                onClose={closeCard}
                              />
                            )}
                          </>
                        )}
                      </div>
                    </CardBoxTag>

                    <div
                      data-card-title
                      className="flex w-full justify-center transition-opacity duration-200"
                    >
                      <DesktopCardCaption item={item} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {firstItem && !framed && (
          <div
            ref={proxyOuterRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-[45]"
            style={{ visibility: "hidden", perspective: "1500px", filter: CARD_DROP_SHADOW }}
          >
            <div
              ref={proxyInnerRef}
              className="relative size-full"
              style={{ transformStyle: "preserve-3d", willChange: "transform" }}
            >
              <div
                className="absolute inset-0 overflow-hidden rounded-[4%]"
                style={{ backfaceVisibility: "hidden" }}
              >
                {renderCard(firstItem, true)}
                {heroCardImageSrc && heroCardImageSrc !== firstItem.imageSrc && (
                  <div ref={proxyHeroFrontRef} className="absolute inset-0">
                    {renderCard({ title: "", imageSrc: heroCardImageSrc }, true)}
                  </div>
                )}
              </div>
              <div
                className="absolute inset-0 overflow-hidden rounded-[4%]"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              >
                {renderCard(firstItem, true)}
              </div>
            </div>
          </div>
        )}
        {(!firstItem || framed) && (
          <div ref={proxyOuterRef} className="hidden">
            <div ref={proxyInnerRef} />
          </div>
        )}
      </div>
    </div>
  );
};

export default function GalleryCardField({
  title = "Defining Eras",
  items = [],
  framed = false,
  gold = false,
  mobileFlow = false,
  scopeWipe = false,
  syncYears = false,
  fieldLabels = DEFAULT_YARDS,
  heroCardAriaLabel,
  heroCardTargetIndex = 0,
  heroCardImageSrc,
  ariaLabel,
  className,
}: {
  title?: string;
  items?: GalleryCardItem[];
  framed?: boolean;
  gold?: boolean;
  mobileFlow?: boolean;
  scopeWipe?: boolean;
  syncYears?: boolean;
  fieldLabels?: (number | string)[];
  heroCardAriaLabel?: string;
  heroCardTargetIndex?: number;
  heroCardImageSrc?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isDesktop = useIsDesktop();
  useEagerOnNear(sectionRef, "200%");

  return (
    <section
      ref={sectionRef}
      data-scene
      aria-label={ariaLabel ?? title}
      className={cn(
        "relative z-[2] -mt-[10vw] text-foreground lg:pointer-events-none [clip-path:polygon(0_10vw,100%_0,100%_100%,0_100%)] lg:mt-0 lg:[clip-path:none]",
        mobileFlow && "mt-0 [clip-path:none]",
        className,
      )}
    >
      <div
        id="gallery"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 lg:top-[128svh]"
      />
      {isDesktop ? (
        <DesktopGallery
          title={title}
          items={items}
          framed={framed}
          gold={gold}
          scopeWipe={scopeWipe}
          syncYears={syncYears}
          fieldLabels={syncYears ? extractYears(items) : fieldLabels}
          heroCardAriaLabel={heroCardAriaLabel}
          heroCardTargetIndex={heroCardTargetIndex}
          heroCardImageSrc={heroCardImageSrc}
        />
      ) : (
        <MobileGallery
          title={title}
          items={items}
          framed={framed}
          gold={gold}
          edge={mobileFlow}
        />
      )}
    </section>
  );
}

