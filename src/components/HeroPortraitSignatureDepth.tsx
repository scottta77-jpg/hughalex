import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import * as THREE from "three";
import { cn } from "../lib/cn";
import { resolveMediaSrc } from "../lib/mediaSrc";
import { Media } from "./Media";
import { useMotionTokens } from "../lib/kitMotion";
import { introSignal } from "../lib/introSignal";
import { GoldCardFace } from "./GoldCardFace";
import { LightOverlay, PebbleOverlay, TEXTURES } from "./PebbleTexture";
import { useCoverNextSection } from "../lib/sectionNeighbour";
import { useFitWidth } from "../lib/useFitWidth";
import HeroReleasePlayer, { type HeroRelease } from "./HeroReleasePlayer";

export type LensOutline = {
  size: [number, number];
  lenses: [number, number][][];
};

const SIG_EASE: [number, number, number, number] = [0.65, 0.05, 0.36, 1];
const PIVOT: [number, number] = [0.504, 0.667];
const BASE_DELAY = 0.55;

const VERTEX_SHADER = `
uniform vec4 uRect;
uniform vec2 uPivot;
uniform vec2 uAnchor;
uniform float uZoom;
uniform vec2 uLockAnchor;
uniform float uLockZoom;
uniform vec2 uView;
uniform vec2 uTiltCenter;
uniform vec2 uTilt;
varying vec2 vUv;
varying vec2 vLock;
vec2 place(vec2 anchor, float zoom) {
  vec2 rest = mix(uRect.xy, uRect.zw, uv);
  vec2 pivot = mix(uRect.xy, uRect.zw, uPivot);
  return anchor + (rest - pivot) * zoom;
}
void main() {
  vUv = uv;
  vLock = place(uLockAnchor, uLockZoom) * 0.5 + 0.5;
  vec2 half_ = uView * 0.5;
  vec2 p = place(uAnchor, uZoom) * half_ - uTiltCenter;
  float down = -p.y;
  float y1 = down * cos(uTilt.y);
  float z1 = down * sin(uTilt.y);
  float x2 = p.x * cos(uTilt.x) + z1 * sin(uTilt.x);
  float z2 = -p.x * sin(uTilt.x) + z1 * cos(uTilt.x);
  float w = (1400.0 - z2) / 1400.0;
  gl_Position = vec4((uTiltCenter * w + vec2(x2, -y1)) / half_, 0.0, w);
}
`;

const FRAGMENT_SHADER = `
uniform sampler2D uDiffuse;
uniform sampler2D uDepth;
uniform sampler2D uAlpha;
uniform sampler2D uMask;
uniform sampler2D uTint;
uniform sampler2D uLogo;
uniform sampler2D uRefl;
uniform vec2 uPointer;
uniform float uScroll;
uniform float uLens;
uniform float uMaskEdge;
uniform vec2 uCell;
uniform vec2 uRes;
uniform float uVideoAspect;
uniform float uReveal;
uniform float uLensIn;
varying vec2 vUv;
varying vec2 vLock;

vec2 coverUv(vec2 screen) {
  float aspect = uRes.x / uRes.y;
  vec2 c = screen - 0.5;
  if (aspect > uVideoAspect) c.y *= uVideoAspect / aspect;
  else c.x *= aspect / uVideoAspect;
  return c + 0.5;
}

vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1.0e-10)), d / (q.x + 1.0e-10), q.x);
}
vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}
vec3 grade(vec3 rgb, float sat, float bright) {
  vec3 hsv = rgb2hsv(rgb);
  hsv.y = clamp(hsv.y * sat, 0.0, 1.0);
  hsv.z = clamp(hsv.z * bright, 0.0, 1.0);
  return hsv2rgb(hsv);
}
vec3 overlayBlend(vec3 base, vec3 top) {
  return mix(2.0 * base * top, 1.0 - 2.0 * (1.0 - base) * (1.0 - top), step(0.5, base));
}

void main() {
  float depth = texture2D(uDepth, vUv).r;
  vec2 shift = vec2(0.0, -uScroll * 0.018);
  vec2 uv = vUv + shift * (depth - 0.5);
  vec3 base = texture2D(uDiffuse, uv).rgb;
  float alpha = texture2D(uAlpha, uv).r;
  float maskValue = texture2D(uMask, uv).r;
  float feather = max(fwidth(maskValue), 0.002);
  float edge = smoothstep(uMaskEdge - feather, uMaskEdge + feather, maskValue) * uLens;
  vec2 videoUv = coverUv(vLock) + vec2(-0.03 * uPointer.x, 0.02 * uPointer.y);
  float reveal = 1.0 - smoothstep(uReveal * 1.25 - 0.25, uReveal * 1.25, vUv.y);
  float lens = edge * uLensIn * reveal;
  vec3 color = base;
  if (lens > 0.001) {
    vec3 refl = texture2D(uRefl, clamp(videoUv, 0.0, 1.0)).rgb;
    vec3 lensColor = grade(refl, 0.75, 0.6) * 1.3;
    vec2 crt = vLock;
    float gx = crt.x / uCell.x * 6.2831853;
    vec3 grille = 0.5 + 0.5 * vec3(sin(gx), sin(gx + 2.0944), sin(gx + 4.1888));
    lensColor *= mix(vec3(1.0), 0.62 + 0.76 * grille, 0.25);
    lensColor *= 1.0 - 0.19 * (0.5 + 0.5 * sin(crt.y / uCell.y * 6.2831853));
    lensColor *= 1.11;
    vec4 shade = texture2D(uTint, uv);
    lensColor = mix(lensColor, overlayBlend(lensColor, grade(shade.rgb, 2.8, 1.0)), shade.a);
    vec4 logo = texture2D(uLogo, uv);
    lensColor = mix(lensColor, lensColor * logo.rgb, logo.a * 0.2);
    color = mix(base, lensColor, lens);
  }
  gl_FragColor = vec4(color, alpha * reveal);
}
`;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep01 = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const easeOutCubic01 = (v: number) => 1 - (1 - clamp01(v)) ** 3;

const catmullRomClosedPath = (pts: [number, number][]) => {
  const len = pts.length;
  const at = (idx: number) => pts[(idx + len) % len];
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  pts.forEach((p, idx) => {
    const [prev, next, next2] = [at(idx - 1), at(idx + 1), at(idx + 2)];
    const c1 = [p[0] + (next[0] - prev[0]) / 6, p[1] + (next[1] - prev[1]) / 6];
    const c2 = [next[0] - (next2[0] - p[0]) / 6, next[1] - (next2[1] - p[1]) / 6];
    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${next[0]} ${next[1]}`;
  });
  return `${d}Z`;
};

const createLensOutlineTexture = ({ size, lenses }: LensOutline) => {
  const canvas = document.createElement("canvas");
  canvas.width = size[0];
  canvas.height = size[1];
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size[0], size[1]);
  ctx.fillStyle = "#fff";
  lenses.forEach((pts) => ctx.fill(new Path2D(catmullRomClosedPath(pts))));
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
};

export default function HeroPortraitSignatureDepth({
  title = "Hugh Alexander",
  heading,
  backgroundText,
  description = "",
  cardText = "",
  imageSrc = "",
  imageAlt = "",
  diffuseSrc = "",
  depthSrc = "",
  alphaSrc = "",
  lensMaskSrc = "",
  lensTintSrc = "",
  lensLogoSrc = "",
  lensOutline,
  lensOpacity = 0.75,
  lensPivot = PIVOT,
  reflectionSrc = "",
  reflectionVideoSrc = "",
  wordmarkSrcs = [],
  cardImageSrc = "",
  cardImageAlt = "",
  eyebrow,
  headline,
  headlineNote,
  cardRelease,
  signatureText,
  ariaLabel = "Hero section",
  className,
}: {
  title?: string;
  heading?: string;
  backgroundText?: string;
  description?: string;
  cardText?: string;
  imageSrc?: string;
  imageAlt?: string;
  diffuseSrc?: string;
  depthSrc?: string;
  alphaSrc?: string;
  lensMaskSrc?: string;
  lensTintSrc?: string;
  lensLogoSrc?: string;
  lensOutline?: LensOutline;
  lensOpacity?: number;
  lensPivot?: [number, number];
  reflectionSrc?: string;
  reflectionVideoSrc?: string;
  wordmarkSrcs?: string[];
  cardImageSrc?: string;
  cardImageAlt?: string;
  eyebrow?: string;
  headline?: string;
  headlineNote?: string;
  cardRelease?: HeroRelease;
  signatureText?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const placeholderImgRef = useRef<HTMLImageElement>(null);
  const sigOuterRef = useRef<HTMLParagraphElement>(null);
  const sigInnerRef = useRef<HTMLSpanElement>(null);
  const _uid = useId().replace(/:/g, "");

  useFitWidth(sigOuterRef, sigInnerRef, signatureText ?? "", !!signatureText);

  useCoverNextSection(sectionRef);

  const reducedMotion = !!useReducedMotion();
  const { ease, slow } = useMotionTokens();
  const [revealed, setRevealed] = useState(false);
  const hasDepth = !!(diffuseSrc && depthSrc && alphaSrc);

  useEffect(() => {
    if (!introSignal.isClaimed()) {
      setRevealed(true);
      return;
    }
    const nav = document.querySelector<HTMLElement>('nav[aria-label="Main"]');
    if (nav && !introSignal.isRevealed()) {
      nav.style.opacity = "0";
    }
    let timer = 0;
    const unsub = introSignal.onReveal(() => {
      setRevealed(true);
      timer = window.setTimeout(
        () => {
          if (nav) {
            nav.style.transition = "opacity 1.4s cubic-bezier(0.33, 1, 0.68, 1)";
            nav.style.opacity = "";
          }
        },
        reducedMotion ? 0 : 1300,
      );
    });
    return () => {
      unsub();
      window.clearTimeout(timer);
      if (nav) nav.style.opacity = "";
    };
  }, [reducedMotion]);

  useEffect(() => {
    const frameEl = frameRef.current;
    const canvasEl = canvasRef.current;
    const finishReady = () => {
      introSignal.markReady();
      if (!introSignal.isClaimed()) introSignal.reveal();
    };

    if (!frameEl || !canvasEl || reducedMotion || !hasDepth) {
      finishReady();
      return;
    }

    const stageEl = canvasEl.parentElement;
    if (!stageEl) return;

    let disposed = false;
    let raf = 0;
    let inView = true;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      });
    } catch {
      finishReady();
      return;
    }

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const whiteTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    whiteTex.needsUpdate = true;
    const emptyTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    emptyTex.needsUpdate = true;

    const uniforms = {
      uDiffuse: { value: whiteTex as THREE.Texture },
      uDepth: { value: whiteTex as THREE.Texture },
      uAlpha: { value: whiteTex as THREE.Texture },
      uMask: { value: whiteTex as THREE.Texture },
      uTint: { value: whiteTex as THREE.Texture },
      uLogo: { value: whiteTex as THREE.Texture },
      uRefl: { value: whiteTex as THREE.Texture },
      uPointer: { value: new THREE.Vector2() },
      uScroll: { value: 0 },
      uLens: { value: 0 },
      uMaskEdge: { value: lensOutline ? 0.5 : 0.36 },
      uCell: { value: new THREE.Vector2(6 / window.innerWidth, 5 / window.innerHeight) },
      uRes: { value: new THREE.Vector2(1, 1) },
      uVideoAspect: { value: 16 / 9 },
      uRect: { value: new THREE.Vector4(-1, -1, 1, 1) },
      uPivot: { value: new THREE.Vector2(lensPivot[0], lensPivot[1]) },
      uAnchor: { value: new THREE.Vector2() },
      uZoom: { value: 4 },
      uLockAnchor: { value: new THREE.Vector2() },
      uLockZoom: { value: 4 },
      uView: { value: new THREE.Vector2(1, 1) },
      uTiltCenter: { value: new THREE.Vector2() },
      uTilt: { value: new THREE.Vector2() },
      uReveal: { value: 0 },
      uLensIn: { value: 0 },
    };

    const geom = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
    });
    scene.add(new THREE.Mesh(geom, mat));

    const loadedTextures: THREE.Texture[] = [];
    const ua = navigator.userAgent;
    const safariVer = /^((?!chrome|android).)*safari/i.test(ua)
      ? Number(ua.match(/Version\/(\d+)/)?.[1] ?? 0)
      : Infinity;
    const firefoxVer = ua.includes("Firefox")
      ? Number(ua.match(/Firefox\/(\d+)\./)?.[1] ?? 0)
      : Infinity;
    const useBitmap =
      typeof createImageBitmap === "function" && safariVer >= 17 && firefoxVer >= 98;

    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin("anonymous");

    const bmpLoader = new THREE.ImageBitmapLoader();
    bmpLoader.setCrossOrigin("anonymous");
    bmpLoader.setOptions({
      imageOrientation: "flipY",
      premultiplyAlpha: "none",
      colorSpaceConversion: "none",
    });

    const configureTex = (tex: THREE.Texture) => {
      tex.minFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      loadedTextures.push(tex);
      return tex;
    };

    const loadTex = (src?: string): Promise<THREE.Texture | null> =>
      new Promise((resolve) => {
        if (!src) {
          resolve(null);
          return;
        }
        if (!useBitmap) {
          texLoader.load(
            resolveMediaSrc(src),
            (tex) => resolve(configureTex(tex)),
            undefined,
            () => resolve(null),
          );
          return;
        }
        bmpLoader.load(
          resolveMediaSrc(src),
          (bitmap) => {
            const tex = new THREE.Texture(bitmap);
            tex.flipY = false;
            tex.needsUpdate = true;
            resolve(configureTex(tex));
          },
          undefined,
          () => resolve(null),
        );
      });

    let lockZoom = 4;
    const isMobile = () => window.innerWidth < 880;

    const measure = () => {
      const sw = Math.max(1, stageEl.offsetWidth);
      const sh = Math.max(1, stageEl.offsetHeight);
      renderer.setSize(sw, sh, false);
      uniforms.uView.value.set(sw, sh);

      const stageRect = stageEl.getBoundingClientRect();
      const frameRect = frameEl.getBoundingClientRect();
      if (stageRect.width && stageRect.height && frameRect.width) {
        const left = (frameRect.left - stageRect.left) / stageRect.width;
        const right = (frameRect.right - stageRect.left) / stageRect.width;
        const top = (frameRect.top - stageRect.top) / stageRect.height;
        const bottom = (frameRect.bottom - stageRect.top) / stageRect.height;
        uniforms.uRect.value.set(left * 2 - 1, 1 - bottom * 2, right * 2 - 1, 1 - top * 2);
        uniforms.uTiltCenter.value.set(
          (left + right - 1) * 0.5 * stageRect.width,
          (1 - top - bottom) * 0.5 * stageRect.height,
        );
        lockZoom = Math.max(
          (3.97 * (isMobile() ? 2.4 : 1) * stageRect.width) / frameRect.width,
          1.47,
        );
      }
      renderer.getDrawingBufferSize(uniforms.uRes.value);
      uniforms.uCell.value.set(6 / window.innerWidth, 5 / window.innerHeight);
    };

    let videoEl: HTMLVideoElement | null = null;
    let videoTex: THREE.VideoTexture | null = null;
    let fallbackReflTex: THREE.Texture | null = null;
    let useFallbackRefl = !reflectionVideoSrc;

    if (reflectionVideoSrc) {
      const vid = document.createElement("video");
      videoEl = vid;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.crossOrigin = "anonymous";
      vid.preload = "auto";
      vid.src = resolveMediaSrc(reflectionVideoSrc);

      const vTex = new THREE.VideoTexture(vid);
      vTex.minFilter = THREE.LinearFilter;
      vTex.generateMipmaps = false;
      videoTex = vTex;

      vid.addEventListener("loadedmetadata", () => {
        if (vid.videoWidth && vid.videoHeight) {
          uniforms.uVideoAspect.value = vid.videoWidth / vid.videoHeight;
        }
      });
      vid.addEventListener("loadeddata", () => kick());
      vid.addEventListener(
        "error",
        () => {
          useFallbackRefl = true;
          if (fallbackReflTex) uniforms.uRefl.value = fallbackReflTex;
          kick();
        },
        { once: true },
      );
    }

    const syncVideoPlayback = () => {
      if (!videoEl) return;
      if (inView && !document.hidden) {
        videoEl.play().catch(() => {});
      } else {
        videoEl.pause();
      }
    };

    const ro = new ResizeObserver(measure);
    ro.observe(stageEl);
    measure();

    const pointerTarget = new THREE.Vector2();
    const pointerSmooth = new THREE.Vector2();
    const tiltSmooth = new THREE.Vector2();

    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        1 - (e.clientY / window.innerHeight) * 2,
      );
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let texturesLoaded = false;
    let firstFrameRendered = false;
    let revealStartTime = Infinity;
    let lastTiltX = 0;
    let lastTiltY = 0;
    let slowFrames = 0;
    let prevTime = performance.now();

    const renderFrame = (now: number) => {
      raf = 0;
      if (disposed || !inView || document.hidden || !texturesLoaded) return;

      if (!firstFrameRendered) {
        if (!useFallbackRefl && (!videoEl || videoEl.readyState < 2)) return;
        if (videoTex && !useFallbackRefl) {
          videoTex.needsUpdate = true;
          uniforms.uRefl.value = videoTex;
        }
      }

      const dt = now - prevTime;
      prevTime = now;
      slowFrames = dt > 24 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 30 && dpr > 1) {
        dpr = 1;
        slowFrames = 0;
        renderer.setPixelRatio(dpr);
        measure();
      }

      const elapsed = Number.isFinite(revealStartTime) ? (now - revealStartTime) / 1000 : 0;
      const zoomIn = easeOutCubic01(elapsed / 1.4);
      const pointerIn = smoothstep01((elapsed - 1.2) / 0.6);

      const rect = uniforms.uRect.value;
      const anchorX = rect.x + (rect.z - rect.x) * lensPivot[0];
      const anchorY = rect.y + (rect.w - rect.y) * lensPivot[1];
      const lockFactor = 1 - 0.4 * (lockZoom - 1);

      uniforms.uZoom.value = 1.2 - 0.2 * zoomIn;
      uniforms.uAnchor.value.set(anchorX, anchorY - 0.14 * (1 - zoomIn));
      uniforms.uReveal.value = easeOutCubic01(elapsed / 1.1);
      uniforms.uLensIn.value = smoothstep01((elapsed - 0.6) / 0.8);
      uniforms.uLockZoom.value = lockZoom;
      uniforms.uLockAnchor.value.set(anchorX * lockFactor, anchorY * lockFactor);

      pointerSmooth.lerp(pointerTarget, 0.07);
      uniforms.uPointer.value.copy(pointerSmooth).multiplyScalar(pointerIn);
      uniforms.uScroll.value = Math.min(window.scrollY / window.innerHeight, 1.5);

      tiltSmooth.lerp(pointerTarget, 0.07);
      const tx = tiltSmooth.x * pointerIn;
      const ty = tiltSmooth.y * pointerIn;
      if (Math.abs(tx - lastTiltX) > 5e-4 || Math.abs(ty - lastTiltY) > 5e-4) {
        lastTiltX = tx;
        lastTiltY = ty;
        uniforms.uTilt.value.set((tx * 2.5 * Math.PI) / 180, (-ty * 2.1 * Math.PI) / 180);
      }

      renderer.render(scene, camera);

      if (!firstFrameRendered) {
        firstFrameRendered = true;
        canvasEl.style.opacity = "1";
        if (placeholderImgRef.current) placeholderImgRef.current.style.opacity = "0";
        finishReady();
      }

      raf = requestAnimationFrame(renderFrame);
    };

    function kick() {
      syncVideoPlayback();
      if (!raf && texturesLoaded && inView && !document.hidden && !disposed) {
        prevTime = performance.now();
        raf = requestAnimationFrame(renderFrame);
      }
    }

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      kick();
    });
    io.observe(stageEl);
    document.addEventListener("visibilitychange", kick);

    const unsubReveal = introSignal.onReveal(() => {
      revealStartTime = performance.now();
      kick();
    });

    Promise.all(
      [
        diffuseSrc,
        depthSrc,
        alphaSrc,
        lensMaskSrc,
        lensTintSrc,
        lensLogoSrc,
        reflectionSrc,
      ].map(loadTex),
    ).then(([diff, dep, alp, mask, tint, logo, refl]) => {
      if (disposed) return;
      if (!diff || !dep || !alp) {
        finishReady();
        return;
      }
      uniforms.uDiffuse.value = diff;
      uniforms.uDepth.value = dep;
      uniforms.uAlpha.value = alp;
      fallbackReflTex = refl;

      const outlineTex = lensOutline ? createLensOutlineTexture(lensOutline) : null;
      if (outlineTex) loadedTextures.push(outlineTex);

      if ((outlineTex || mask) && tint && (refl || videoTex)) {
        uniforms.uMask.value = (outlineTex ?? mask)!;
        uniforms.uTint.value = tint;
        uniforms.uLogo.value = logo ?? emptyTex;
        uniforms.uLens.value = lensOpacity;
      }

      if (useFallbackRefl && refl) {
        uniforms.uRefl.value = refl;
      }

      texturesLoaded = true;
      kick();
    });

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      unsubReveal();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", kick);
      loadedTextures.forEach((t) => {
        t.dispose();
        if (useBitmap && t.image instanceof ImageBitmap) t.image.close();
      });
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute("src");
        videoEl.load();
      }
      videoTex?.dispose();
      whiteTex.dispose();
      emptyTex.dispose();
      geom.dispose();
      mat.dispose();
      renderer.dispose();
      canvasEl.style.opacity = "0";
      if (placeholderImgRef.current) placeholderImgRef.current.style.opacity = "1";
    };
  }, [
    reducedMotion,
    hasDepth,
    diffuseSrc,
    depthSrc,
    alphaSrc,
    lensMaskSrc,
    lensTintSrc,
    lensLogoSrc,
    reflectionSrc,
    reflectionVideoSrc,
    lensOutline,
    lensOpacity,
    lensPivot,
  ]);

  const titleParts = title.trim().split(/\s+/);
  const marqueeRows = backgroundText
    ? [backgroundText, backgroundText]
    : [titleParts[0] ?? "", titleParts.slice(1).join(" ") || titleParts[0] || ""];
  const headingText = heading ?? title;
  const cardDelay = BASE_DELAY + 0.8;
  const descChars = Array.from(description);

  return (
    <section
      ref={sectionRef}
      aria-label={ariaLabel}
      className={cn(
        "relative z-0 h-svh w-full overflow-hidden lg:sticky lg:top-0 lg:z-[-1] bg-[var(--tint-3)] text-[var(--tint-2)]",
        className,
      )}
    >
      <PebbleOverlay blend="screen" />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[calc(8.333%-6svh)] flex h-[112svh] flex-col gap-[2svh]"
      >
        {marqueeRows.map((word, rowIdx) => {
          const wordmarkSrc = wordmarkSrcs[rowIdx];
          return (
            <div
              key={rowIdx}
              className="flex flex-[0_0_55svh] items-center overflow-hidden mix-blend-soft-light"
            >
              <motion.div
                initial={reducedMotion ? false : { y: "105%", skewY: 4 }}
                animate={revealed ? { y: "0%", skewY: 0 } : undefined}
                transition={{ duration: 1.2, ease, delay: 0.1 + rowIdx * 0.12 }}
                className="flex h-[55svh] items-center"
              >
                <div
                  className="flex h-[55svh] w-max shrink-0 items-center gap-[8vw] px-[4vw]"
                  style={
                    reducedMotion
                      ? { transform: "translateX(-12%)" }
                      : {
                          animation: `${
                            rowIdx ? "marquee-horizontal-reverse" : "marquee-horizontal"
                          } 90s linear infinite`,
                        }
                  }
                >
                  {[0, 1, 2, 3].map((copyIdx) =>
                    wordmarkSrc ? (
                      <div key={copyIdx} className="relative h-full shrink-0">
                        <Media
                          src={wordmarkSrc}
                          alt=""
                          loading="eager"
                          decoding="async"
                          className="h-full w-auto max-w-none opacity-0"
                        />
                        <div
                          className="absolute inset-0 bg-[var(--background)]"
                          style={{
                            maskImage: `url("${resolveMediaSrc(wordmarkSrc)}")`,
                            maskSize: "contain",
                            maskRepeat: "no-repeat",
                            maskPosition: "center",
                            WebkitMaskImage: `url("${resolveMediaSrc(wordmarkSrc)}")`,
                            WebkitMaskSize: "contain",
                            WebkitMaskRepeat: "no-repeat",
                            WebkitMaskPosition: "center",
                          }}
                        />
                      </div>
                    ) : (
                      <div
                        key={copyIdx}
                        className="shrink-0 font-[family-name:var(--font-heading)] text-[length:72svh] font-extrabold uppercase leading-[0.8] text-[var(--background)]"
                      >
                        {word}
                      </div>
                    ),
                  )}
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      <LightOverlay src={TEXTURES.light01} className="z-[5]" />

      <div className="absolute inset-0 z-[6] origin-bottom lg:[transform:scale(calc(1-var(--jj-wipe,0)*0.18))]">
        <Media
          src={imageSrc}
          alt={imageAlt}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          sizes="200vw"
          className={cn(
            "absolute bottom-0 left-1/2 h-[72svh] w-auto max-w-none -translate-x-1/2 object-contain object-bottom",
            hasDepth && "hidden",
          )}
        />
        {hasDepth && (
          <div
            ref={frameRef}
            className="absolute left-1/2 top-[32svh] aspect-[2432/1750] w-[max(280vw,111svh)] -translate-x-1/2 lg:top-[4.5svh] lg:w-[max(88vw,139svh)]"
          >
            <img
              ref={placeholderImgRef}
              src={resolveMediaSrc(diffuseSrc)}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
              className="absolute inset-0 size-full object-cover"
              style={{
                maskImage: `url("${resolveMediaSrc(alphaSrc)}")`,
                maskSize: "100% 100%",
                maskMode: "luminance",
                WebkitMaskImage: `url("${resolveMediaSrc(alphaSrc)}")`,
                WebkitMaskSize: "100% 100%",
              }}
            />
          </div>
        )}
        {hasDepth && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 size-full opacity-0"
          />
        )}
      </div>

      <div className="absolute inset-x-0 top-0 z-[7] flex justify-center pt-[2.25rem]">
        <div className="overflow-hidden pb-[0.2em] -mb-[0.2em]">
          <motion.h1
            initial={reducedMotion ? false : { y: "110%" }}
            animate={revealed ? { y: "0%" } : undefined}
            transition={{ duration: slow, ease, delay: BASE_DELAY + 0.75 }}
            className="whitespace-nowrap text-[length:clamp(1.25rem,1.6vw,1.6rem)] uppercase leading-[0.9] text-[var(--tint-2)]"
          >
            {headingText}
          </motion.h1>
        </div>
      </div>

      {(eyebrow || headline) && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={revealed ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: slow, ease, delay: BASE_DELAY + 0.85 }}
          className="absolute left-[var(--gutter)] top-[5.75rem] z-[7] max-w-[calc(100%-2*var(--gutter))] lg:top-[14%] lg:max-w-[39vw]"
        >
          {eyebrow && <p className="font-mono text-[0.625rem] uppercase tracking-[0.25em] text-[var(--rich)] lg:text-[0.75rem]">{eyebrow}</p>}
          {headline && (
            <p
              className="mt-4 text-[length:clamp(3.25rem,min(12vw,11svh),4.5rem)] font-normal leading-[0.92] tracking-[-0.065em] text-[var(--tint-2)] lg:mt-6 lg:text-[length:clamp(4rem,min(7.5vw,13svh),10rem)]"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              {headline.split("\n").map((line, index) => (
                <span key={index} className={cn("block whitespace-nowrap", index > 0 && "italic text-[var(--rich)]")}>
                  {line}
                </span>
              ))}
            </p>
          )}
          {headlineNote && (
            <p className="mt-4 text-[length:clamp(0.875rem,1.25vw,1.25rem)] leading-[1.3] tracking-[-0.02em] text-[var(--tint-2)] lg:mt-6">
              <span aria-hidden="true" className="mr-3 inline-block h-px w-7 bg-[var(--rich)] align-middle" />
              {headlineNote}
            </p>
          )}
        </motion.div>
      )}

      <div className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-[var(--gutter)] z-[7] flex items-end gap-3 lg:bottom-[6%] lg:w-[clamp(9rem,13.6vw,13rem)] lg:flex-col lg:items-start lg:gap-5">
        <div className="flex items-end">
          <motion.div
            data-hero-card
            initial={reducedMotion ? false : { opacity: 0, y: 40, rotate: -6 }}
            animate={revealed ? { opacity: 1, y: 0, rotate: 0 } : undefined}
            transition={{ duration: slow, ease, delay: cardDelay }}
            className="w-[clamp(5rem,21vw,6.5rem)] lg:w-[clamp(6.5rem,10vw,9.5rem)]"
          >
            <motion.div
              animate={reducedMotion ? undefined : { y: [0, -6, 0], rotate: [0, 1, 0] }}
              transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
              className="relative aspect-[144/211] drop-shadow-[0_0.75rem_1.25rem_color-mix(in_srgb,var(--tint-2)_30%,transparent)]"
            >
              <GoldCardFace src={cardImageSrc} alt={cardImageAlt} eager sizes="10rem" />
              {cardRelease && <HeroReleasePlayer release={cardRelease} />}
            </motion.div>
          </motion.div>
        </div>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={revealed ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: slow, ease, delay: cardDelay + 0.3 }}
          className="sr-only text-pretty leading-[1.3] text-[var(--band-ink,var(--background))] lg:not-sr-only lg:text-[length:var(--text-body)]"
        >
          {cardText}
        </motion.p>
      </div>

      <div className="absolute inset-x-[var(--gutter)] top-[17rem] z-[7] hidden flex-row-reverse items-start justify-between gap-[1rem] lg:left-auto lg:right-[var(--gutter)] lg:top-[47%] lg:flex lg:w-[clamp(9rem,13.6vw,13rem)] lg:flex-col lg:items-stretch lg:justify-start lg:gap-[1.5rem]">
        <div className="flex w-[clamp(6.75rem,30vw,8.5rem)] shrink-0 items-end lg:h-[calc(clamp(6.5rem,10vw,9.5rem)*1.465)] lg:w-full">
          {signatureText ? (
            <motion.p
              ref={sigOuterRef}
              aria-hidden="true"
              initial={reducedMotion ? false : { clipPath: "inset(-35% 100% -35% -10%)" }}
              animate={revealed ? { clipPath: "inset(-35% -25% -35% -10%)" } : undefined}
              transition={{ duration: 1.6, ease: SIG_EASE, delay: cardDelay + 0.2 }}
              className="w-full -rotate-[8deg] whitespace-nowrap text-center font-[family-name:var(--font-signature,var(--font-heading))] text-[length:clamp(2.5rem,5vw,4.75rem)] leading-[1.1]"
              style={{
                color: "color-mix(in srgb, var(--accent) 45%, var(--tint-2))",
              }}
            >
              <span ref={sigInnerRef} className="inline-block px-[0.06em]">
                {signatureText}
              </span>
            </motion.p>
          ) : null}
        </div>

        <div className="max-w-[17rem] text-pretty text-[length:var(--text-body)] leading-[1.3] text-[var(--band-ink,var(--background))] lg:max-w-none">
          <div className="sr-only">{description}</div>
          <motion.div
            aria-hidden="true"
            initial={reducedMotion ? false : "hidden"}
            animate={revealed ? "show" : "hidden"}
            variants={{
              hidden: {},
              show: {
                transition: {
                  delayChildren: cardDelay + 0.6,
                  staggerChildren: 0.018,
                },
              },
            }}
          >
            {descChars.map((ch, idx) => (
              <motion.div
                key={idx}
                className="inline"
                variants={{
                  hidden: { opacity: 0 },
                  show: { opacity: 1, transition: { duration: 0.2 } },
                }}
              >
                {ch}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

    </section>
  );
}

