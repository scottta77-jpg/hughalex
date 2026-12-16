export const isVideoSrc = (src?: string | null): boolean =>
  !!src && /\.(?:mp4|webm|mov|m4v|ogv|ogg)(?:$|[?#&])/i.test(src.trim());

export const resolveMediaSrc = <T extends string | undefined>(src: T): T => src;

export const getResponsiveSrcSet = (src?: string): string | undefined => {
  const base = src?.trim().match(/^(.+)-(?:1600|800)\.webp$/)?.[1];
  return base ? `${base}-800.webp 800w, ${base}-1600.webp 1600w` : undefined;
};

