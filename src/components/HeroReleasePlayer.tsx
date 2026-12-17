import { useEffect, useRef, useState } from "react";

export type HeroRelease = {
  title: string;
  audioSrc: string;
  href: string;
};

export default function HeroReleasePlayer({ release }: { release: HeroRelease }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    setHasError(false);
    setIsLoading(true);
    try {
      await audio.play();
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div data-hero-inline-player className="pointer-events-none absolute inset-0">
      <audio
        ref={audioRef}
        src={release.audioSrc}
        preload="none"
        onPlaying={() => { setIsPlaying(true); setIsLoading(false); }}
        onPause={() => { setIsPlaying(false); setIsLoading(false); }}
        onEnded={() => { setIsPlaying(false); setIsLoading(false); }}
        onWaiting={() => setIsLoading(true)}
        onError={() => { setHasError(true); setIsPlaying(false); setIsLoading(false); }}
      />
      <button
        type="button"
        aria-label={`${isPlaying ? "Pause" : "Play"} ${release.title} by Hugh Alexander`}
        aria-pressed={isPlaying}
        aria-busy={isLoading}
        disabled={isLoading}
        onClick={(event) => { event.stopPropagation(); void togglePlayback(); }}
        className="pointer-events-auto absolute bottom-[7%] right-[7%] flex size-11 items-center justify-center rounded-full border border-[var(--accent)] bg-[color-mix(in_srgb,var(--deep)_75%,transparent)] text-[var(--paper-shade)] shadow-[0_4px_16px_rgb(0_0_0/0.3)] backdrop-blur-md transition-[background-color,transform] hover:scale-105 hover:bg-[var(--rich)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--paper-shade)] disabled:cursor-wait motion-reduce:transform-none"
      >
        <span aria-hidden="true" className="flex items-center justify-center">
          {isLoading ? (
            <span className="size-3.5 animate-spin rounded-full border border-current border-t-transparent motion-reduce:animate-none" />
          ) : isPlaying ? (
            <svg viewBox="0 0 16 16" fill="currentColor" className="size-3.5">
              <path d="M4 3h3v10H4zm5 0h3v10H9z" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" fill="currentColor" className="ml-0.5 size-3.5">
              <path d="M4 2.2v11.6L13.6 8 4 2.2Z" />
            </svg>
          )}
        </span>
      </button>
      {hasError && (
        <p role="status" className="pointer-events-auto absolute inset-x-0 top-full mt-1 bg-[var(--paper-shade)] p-2 text-xs text-[var(--tint-2)]">
          Unable to play. <a href={release.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Listen on Bandcamp ↗</a>
        </p>
      )}
    </div>
  );
}
