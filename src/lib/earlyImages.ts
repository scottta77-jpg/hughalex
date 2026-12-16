const LAZY_IMG_SELECTOR = 'img[data-webild-media][loading="lazy"], img[loading="lazy"]';
const ROOT_MARGIN = "150% 0px";
const BATCH_SIZE = 3;
const DECODE_TIMEOUT = 8000;
const LAZY_VIDEO_SELECTOR = 'video[data-webild-media][preload="none"]';

let imgObserver: IntersectionObserver | null = null;
let videoObserver: IntersectionObserver | null = null;
let scheduled = false;
let draining = false;

const promoteImage = (img: HTMLImageElement) => {
  imgObserver?.unobserve(img);
  if (img.loading === "lazy") {
    img.loading = "eager";
  }
};

const scheduleIdle = (cb: () => void) => {
  const win = window as Window & {
    requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === "function") {
    win.requestIdleCallback(cb, { timeout: 2000 });
  } else {
    window.setTimeout(cb, 200);
  }
};

const decodeBatch = (imgs: HTMLImageElement[]) =>
  Promise.race([
    Promise.allSettled(imgs.map((img) => img.decode())),
    new Promise((resolve) => window.setTimeout(resolve, DECODE_TIMEOUT)),
  ]);

const drainNextBatch = () => {
  const batch = Array.from(document.querySelectorAll<HTMLImageElement>(LAZY_IMG_SELECTOR)).slice(
    0,
    BATCH_SIZE,
  );
  if (!batch.length) {
    draining = false;
    return;
  }
  for (const img of batch) {
    if (img.fetchPriority !== "high") {
      img.fetchPriority = "low";
    }
    promoteImage(img);
  }
  decodeBatch(batch).then(() => scheduleIdle(drainNextBatch));
};

const startDraining = () => {
  if (draining) return;
  draining = true;
  const kick = () => {
    const highImgs = Array.from(
      document.querySelectorAll<HTMLImageElement>('img[fetchpriority="high"]'),
    ).filter((img) => !img.complete);
    decodeBatch(highImgs).then(() => scheduleIdle(drainNextBatch));
  };
  if (document.readyState === "complete") {
    scheduleIdle(kick);
  } else {
    window.addEventListener("load", () => scheduleIdle(kick), { once: true });
  }
};

const scanEarlyImages = () => {
  scheduled = false;
  imgObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLImageElement) {
          promoteImage(entry.target);
        }
      }
    },
    { rootMargin: ROOT_MARGIN },
  );
  imgObserver.disconnect();

  videoObserver ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const video = entry.target as HTMLVideoElement;
      if (entry.isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }
  });
  videoObserver.disconnect();

  document.querySelectorAll<HTMLVideoElement>(LAZY_VIDEO_SELECTOR).forEach((v) =>
    videoObserver?.observe(v),
  );

  const lazyImgs = document.querySelectorAll<HTMLImageElement>(LAZY_IMG_SELECTOR);
  lazyImgs.forEach((img) => imgObserver?.observe(img));
  if (lazyImgs.length) startDraining();
};

export const scheduleEarlyImages = () => {
  if (!scheduled && typeof IntersectionObserver !== "undefined") {
    scheduled = true;
    window.requestAnimationFrame(scanEarlyImages);
  }
};

