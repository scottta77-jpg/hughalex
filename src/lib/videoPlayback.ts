const MAX_RETRIES = 20;

const muteVideo = (el: HTMLVideoElement) => {
  el.defaultMuted = true;
  el.muted = true;
};

const tryPlay = (el: HTMLVideoElement, onPlayed: () => void, retries = MAX_RETRIES) => {
  if (!el.isConnected) return;
  el.play().then(onPlayed, () => {
    if (retries > 1) {
      window.setTimeout(() => tryPlay(el, onPlayed, retries - 1), 600);
    }
  });
};

const ensureAutoplay = (el: HTMLVideoElement) => {
  if (!el.autoplay || !el.paused || el.dataset.webildPlaying !== undefined) return;
  el.dataset.webildPlaying = "";
  tryPlay(el, () => {});
};

const setupVideo = (el: HTMLVideoElement) => {
  if (el.dataset.webildVideo !== undefined) return;
  el.dataset.webildVideo = "";
  if (el.muted || el.hasAttribute("muted") || el.autoplay) {
    muteVideo(el);
  }
  el.setAttribute("playsinline", "");
  ensureAutoplay(el);
};

const scanRoot = (root: Document | Element) => {
  if (root instanceof HTMLVideoElement) setupVideo(root);
  root.querySelectorAll?.("video").forEach(setupVideo);
};

const replayAll = () => {
  document.querySelectorAll("video").forEach((el) => {
    delete el.dataset.webildPlaying;
    ensureAutoplay(el);
  });
};

let initialized = false;

export const initVideoPlayback = () => {
  if (initialized || typeof document === "undefined" || typeof MutationObserver === "undefined") {
    return;
  }
  initialized = true;
  scanRoot(document);
  new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "attributes") {
        if (!(m.target instanceof HTMLVideoElement)) continue;
        delete m.target.dataset.webildVideo;
        delete m.target.dataset.webildPlaying;
        setupVideo(m.target);
      } else {
        m.addedNodes.forEach((node) => {
          if (node instanceof Element) {
            scanRoot(node.tagName === "SOURCE" && node.parentElement ? node.parentElement : node);
          }
        });
      }
    }
  }).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["src", "autoplay"],
  });

  document.addEventListener("touchstart", replayAll, { once: true, passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") replayAll();
  });
};

initVideoPlayback();

