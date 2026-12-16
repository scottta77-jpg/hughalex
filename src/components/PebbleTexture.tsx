import type { CSSProperties } from "react";
import { resolveMediaSrc } from "../lib/mediaSrc";

const TEXTURE_BASE = "/media/textures/";

export const TEXTURES = {
  pebble: `${TEXTURE_BASE}tex-pebble-1600.webp`,
  grass: `${TEXTURE_BASE}tex-grass-1600.webp`,
  leather: `${TEXTURE_BASE}tex-leather-1600.webp`,
  paper: `${TEXTURE_BASE}tex-paper-grain-1600.webp`,
  light01: `${TEXTURE_BASE}tex-light-01-1600.webp`,
  light03: `${TEXTURE_BASE}tex-light-03-1600.webp`,
} as const;

export const textureUrl = (src: string) => `url("${resolveMediaSrc(src)}")`;

export const PEBBLE_TILE = "var(--pebble-tile, 480px)";

export const pebbleStyle = (src: string = TEXTURES.pebble): CSSProperties => ({
  backgroundImage: textureUrl(src),
  backgroundSize: `${PEBBLE_TILE} ${PEBBLE_TILE}`,
  backgroundRepeat: "repeat",
});

export function PebbleOverlay({
  className = "",
  blend = "var(--pebble-blend, multiply)",
  opacity = 1,
  src = TEXTURES.pebble,
  tile = PEBBLE_TILE,
  fixed = false,
  base,
}: {
  className?: string;
  blend?: string;
  opacity?: number | string;
  src?: string;
  tile?: string;
  fixed?: boolean;
  base?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`.trim()}
      style={{
        backgroundColor: base,
        backgroundImage: textureUrl(src),
        backgroundSize: `${tile} ${tile}`,
        backgroundRepeat: "repeat",
        backgroundAttachment: fixed ? "fixed" : undefined,
        backgroundBlendMode: base ? (blend as CSSProperties["backgroundBlendMode"]) : undefined,
        mixBlendMode: base ? undefined : (blend as CSSProperties["mixBlendMode"]),
        opacity,
      }}
    />
  );
}

export function LightOverlay({
  className = "",
  src = TEXTURES.light03,
  opacity = 1,
  style,
}: {
  className?: string;
  src?: string;
  opacity?: number | string;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`.trim()}
      style={{
        backgroundImage: textureUrl(src),
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        mixBlendMode: "soft-light",
        opacity,
        ...style,
      }}
    />
  );
}

