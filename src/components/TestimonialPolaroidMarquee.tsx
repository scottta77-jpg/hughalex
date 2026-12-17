import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { cn } from "../lib/cn";
import { Media } from "./Media";
import { useEagerOnNear, useMotionTokens } from "../lib/kitMotion";
import { PebbleOverlay, TEXTURES } from "./PebbleTexture";
import { findNeighbourSection } from "../lib/sectionNeighbour";

export type MarqueePolaroidItem = {
  title: string;
  imageSrc: string;
  imageAlt?: string;
  href?: string;
};

const WIDTH_FACTORS = [0.92, 1.13, 1, 1.17];
const ROTATIONS = [-3.3, 4.2, 4.4, 0, -2.5, 3.1];
const TOP_PADDINGS = [0, 0.3, 0.1, 0.48, 0.05, 0.22];

export default function TestimonialPolaroidMarquee({
  title = "",
  items = [],
  joinFooter = false,
  ariaLabel = "Quote section",
  className,
}: {
  title?: string;
  items?: MarqueePolaroidItem[];
  joinFooter?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  useEagerOnNear(sectionRef, "150%");
  const reducedMotion = !!useReducedMotion();
  const { ease, slow } = useMotionTokens();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, (p) =>
    reducedMotion ? "0rem" : `${(10 - Math.min(1, Math.max(0, p)) * 16).toFixed(2)}rem`,
  );

  const lines = title
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim().split(/\s+/).filter(Boolean))
    .filter((line) => line.length > 0);
  const [darkTriggered, setDarkTriggered] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let raf = 0;
    let lastKey = "";

    const update = () => {
      raf = 0;
      const nextSec = findNeighbourSection(el, "next");
      if (joinFooter) {
        const rect = el.getBoundingClientRect();
        const dark = Math.min(1, Math.max(0, -rect.top / (0.45 * rect.height))).toFixed(3);
        const key = `${dark}|${rect.height}`;
        if (key === lastKey) return;
        lastKey = key;
        for (const target of [el, nextSec]) {
          if (target instanceof HTMLElement) {
            target.style.setProperty("--join-dark", dark);
            target.style.setProperty("--join-y", `${-rect.height}px`);
          }
        }
        return;
      }
      const nextTop = nextSec ? nextSec.getBoundingClientRect().top : Infinity;
      setDarkTriggered(!!nextSec && nextTop <= 0.7 * window.innerHeight);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [joinFooter]);

  const renderCard = (item: MarqueePolaroidItem, idx: number, isClone: boolean) => {
    const CardTag = item.href ? "a" : "div";
    return (
      <div
        key={`${isClone ? "b" : "a"}${idx}`}
        className="shrink-0 px-[clamp(0.5rem,1vw,1rem)]"
        style={{
          width: `calc(var(--pw) * ${WIDTH_FACTORS[idx % WIDTH_FACTORS.length]})`,
          paddingTop: `calc(var(--pw) * ${TOP_PADDINGS[idx % TOP_PADDINGS.length]})`,
        }}
      >
        <CardTag
          {...(item.href ? { href: item.href } : {})}
          aria-hidden={isClone || undefined}
          tabIndex={isClone ? -1 : undefined}
          className="group relative block rounded-[2px] bg-[var(--primary)] p-[0.5rem] shadow-[0_1.25rem_2.5rem_color-mix(in_srgb,var(--tint-2)_28%,transparent)]"
          style={{ rotate: `${ROTATIONS[idx % ROTATIONS.length]}deg` }}
        >
          <div className="relative overflow-hidden rounded-[1px]">
            <Media
              src={item.imageSrc}
              alt={isClone ? "" : (item.imageAlt ?? "")}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 880px) 26vw, 55vw"
              className="aspect-[3/4] w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 flex translate-y-[0.5rem] items-end justify-between gap-[0.75rem] bg-[linear-gradient(to_top,color-mix(in_srgb,var(--deep)_70%,transparent),transparent)] px-[1rem] pb-[1rem] pt-[3rem] text-white opacity-0 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
              <p className="min-w-0 text-balance text-[length:var(--text-body)] font-medium leading-[1.3]">
                {item.title}
              </p>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-[1.1rem] shrink-0"
              >
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </div>
          </div>
        </CardTag>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      aria-label={ariaLabel}
      className={cn(
        "relative w-full overflow-hidden pb-[max(var(--section-space),clamp(4rem,17.6vw,16rem))] pt-[var(--section-space)] text-[var(--tint-2)]",
        joinFooter
          ? "bg-[color-mix(in_srgb,var(--background)_calc(var(--join-dark,0)*100%),var(--tint-3))]"
          : cn(
              "transition-[background-color] duration-[800ms] ease-[cubic-bezier(0.65,0.05,0.36,1)]",
              darkTriggered ? "bg-background" : "bg-[var(--tint-3)]",
            ),
        className,
      )}
    >
      {joinFooter ? (
        <>
          <PebbleOverlay blend="screen" opacity="calc(1 - var(--join-dark, 0))" />
          <PebbleOverlay
            src={TEXTURES.leather}
            blend="overlay"
            opacity="var(--join-dark, 0)"
          />
        </>
      ) : (
        <>
          <PebbleOverlay
            blend="screen"
            opacity={+!darkTriggered}
            className="transition-opacity duration-[800ms] ease-[cubic-bezier(0.65,0.05,0.36,1)]"
          />
          <PebbleOverlay
            src={TEXTURES.leather}
            blend="overlay"
            opacity={+!!darkTriggered}
            className="transition-opacity duration-[800ms] ease-[cubic-bezier(0.65,0.05,0.36,1)]"
          />
        </>
      )}

      <motion.div
        initial={reducedMotion ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.06 } },
        }}
        className="relative mx-auto w-[var(--container)] text-center"
      >
        <h2
          className={cn(
            "mx-auto max-w-[8.6em] text-[length:clamp(2rem,10vw,4.5rem)] uppercase leading-[0.9] transition-colors duration-[800ms] lg:text-[length:clamp(4rem,10vw,9rem)]",
            joinFooter
              ? "transition-none text-[color-mix(in_srgb,var(--foreground)_calc(var(--join-dark,0)*100%),var(--tint-2))]"
              : darkTriggered
                ? "text-foreground"
                : "text-[var(--tint-2)]",
          )}
        >
          <div className="sr-only">{title.replace(/\s+/g, " ").trim()}</div>
          <div aria-hidden="true">
            {lines.map((lineWords, lineIdx) => (
              <div key={lineIdx} className={lines.length > 1 ? "block" : "inline"}>
                {lineWords.map((word, idx) => (
                  <div
                    key={`${lineIdx}-${idx}`}
                    className="mx-[0.12em] inline-block overflow-hidden pb-[0.2em] -mb-[0.2em] align-top"
                  >
                    <motion.div
                      variants={{
                        hidden: { y: "110%" },
                        show: { y: "0%", transition: { duration: slow, ease } },
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </h2>
      </motion.div>

      <motion.div
        style={{ y: parallaxY }}
        className="relative -mt-[3rem] overflow-hidden pb-[3rem] [--pw:50vw] lg:-mt-[clamp(4rem,8vw,9rem)] lg:[--pw:24vw]"
      >
        <div
          className="flex w-max"
          style={
            reducedMotion ? undefined : { animation: "marquee-horizontal 80s linear infinite" }
          }
        >
          <div className="flex shrink-0 items-start">
            {items.map((item, idx) => renderCard(item, idx, false))}
          </div>
          <div aria-hidden="true" className="flex shrink-0 items-start">
            {items.map((item, idx) => renderCard(item, idx, true))}
          </div>
        </div>
      </motion.div>

      {!joinFooter && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[clamp(4rem,17.6vw,16rem)] bg-[var(--background)] [clip-path:polygon(0_100%,100%_0,100%_100%)]"
        />
      )}
    </section>
  );
}

