import { useEffect, type CSSProperties, type ComponentProps } from "react";
import { motion } from "motion/react";
import "../lib/videoPlayback";
import { getResponsiveSrcSet, isVideoSrc, resolveMediaSrc } from "../lib/mediaSrc";
import { scheduleEarlyImages } from "../lib/earlyImages";

export type MediaProps = {
  src?: string;
  alt?: string;
  onLoad?: () => void;
  srcSet?: string;
  sizes?: string;
  loading?: "eager" | "lazy";
  decoding?: "async" | "auto" | "sync";
  fetchPriority?: "high" | "low" | "auto";
  draggable?: boolean;
  style?: CSSProperties;
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
};

const stripImgAttrsForVideo = (props: MediaProps) => {
  const {
    alt,
    onLoad,
    srcSet: _srcSet,
    sizes: _sizes,
    loading: _loading,
    decoding: _decoding,
    fetchPriority: _fetchPriority,
    ...rest
  } = props;
  return {
    ...rest,
    "aria-label": alt || undefined,
    onLoadedData: onLoad,
    autoPlay: true,
    muted: true,
    loop: true,
    playsInline: true,
  };
};

const attachResponsiveImgProps = (props: MediaProps) => {
  if (props.srcSet) return props;
  const srcSet = getResponsiveSrcSet(props.src);
  return srcSet ? { ...props, srcSet, sizes: props.sizes ?? "100vw" } : props;
};

export function Media(props: MediaProps) {
  useEffect(scheduleEarlyImages, []);
  const resolved = { ...props, src: resolveMediaSrc(props.src) };
  if (isVideoSrc(resolved.src)) {
    return <video data-webild-media="" {...stripImgAttrsForVideo(resolved)} />;
  }
  return <img data-webild-media="" {...attachResponsiveImgProps(resolved)} />;
}

export function MotionMedia(props: MediaProps & ComponentProps<typeof motion.img>) {
  useEffect(scheduleEarlyImages, []);
  const resolved = { ...props, src: resolveMediaSrc(props.src) };
  if (isVideoSrc(resolved.src)) {
    return (
      <motion.video
        data-webild-media=""
        {...(stripImgAttrsForVideo(resolved) as ComponentProps<typeof motion.video>)}
      />
    );
  }
  return <motion.img data-webild-media="" {...attachResponsiveImgProps(resolved)} />;
}

