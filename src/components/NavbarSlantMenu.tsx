import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { resolveMediaSrc } from "../lib/mediaSrc";
import { PebbleOverlay } from "./PebbleTexture";
import { useMenuDialog } from "../lib/useMenuDialog";

export type SocialItem = {
  label: string;
  href: string;
  icon: "instagram" | "x" | "youtube" | "tiktok" | "twitch" | "spotify" | "bandcamp";
};

export type NavLinkItem = {
  name: string;
  href: string;
};

export type LegalLinkItem = {
  text: string;
  href: string;
};

const MENU_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const SocialIcon = ({ icon }: { icon: SocialItem["icon"] }) => {
  if (icon === "tiktok") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-full">
        <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.78.12V9.77a5.68 5.68 0 1 0 4.9 5.63V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.28 4.28 0 0 1-3.24-1.48Z" />
      </svg>
    );
  }
  if (icon === "x") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-full">
        <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.1 14.43Z" />
      </svg>
    );
  }
  if (icon === "twitch") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-full">
        <path d="M4.3 2 3 5.4v13.7h4.7V22h2.6l2.9-2.9h3.9l5-5V2H4.3Zm15.4 11.2-2.9 2.9h-4.7l-2.5 2.5v-2.5H5.6V3.9h14.1v9.3ZM16.8 7v5.1H15V7h1.8Zm-4.9 0v5.1h-1.8V7h1.8Z" />
      </svg>
    );
  }
  if (icon === "spotify") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-full">
        <path d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5Zm4.47 14.07a.61.61 0 0 1-.84.2c-2.3-1.4-5.2-1.72-8.62-.94a.61.61 0 0 1-.27-1.19c3.74-.85 6.95-.49 9.53 1.09.29.18.38.55.2.84Zm1.2-2.66a.76.76 0 0 1-1.05.25c-2.64-1.62-6.66-2.09-9.78-1.14a.76.76 0 1 1-.44-1.46c3.57-1.08 8-.56 11.02 1.3.36.22.47.69.25 1.05Zm.1-2.77c-3.16-1.88-8.38-2.05-11.4-.1.13 0-.62.38-.96-.24a.91.91 0 0 1 .32-1.25c3.48-2.15 9.26-1.95 12.94.24a.91.91 0 0 1-.9 1.35Z" />
      </svg>
    );
  }
  if (icon === "bandcamp") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-full">
        <path d="M2.5 17.5 8.1 6.5h13.4l-5.6 11H2.5Z" />
      </svg>
    );
  }
  if (icon === "youtube") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        className="size-full"
      >
        <rect x="3" y="6" width="18" height="12" rx="3" />
        <path d="M10 9.5v5l4.5-2.5z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="size-full"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
};

const DEFAULT_EMBLEM_PATHS = [
  "M2 28L9 32L18.5 30L28 32L35 28L31 43L18.5 39L6 43Z",
  "M0 0L11 7L18 6V27L9 30L1 24Z M6 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",
  "M37 0L26 7L19 6V27L28 30L36 24Z M23 16a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",
];

const EmblemSvg = ({ className, paths }: { className?: string; paths: string[] }) => (
  <svg viewBox="0 0 37 43" fill="currentColor" aria-hidden="true" className={className}>
    {paths.map((d, idx) => (
      <path key={idx} d={d} fillRule="evenodd" />
    ))}
  </svg>
);

export default function NavbarSlantMenu({
  brand = "Hugh Alexander",
  homeAriaLabel,
  navItems = [],
  socials = [],
  copyright = "© Hugh Alexander",
  note = "Gospel, Soul & Reggae",
  legalLinks = [],
  credit = "Built by Cornerstone Digital",
  creditHref,
  menuText = "Menu",
  closeText = "Close",
  sound = false,
  soundSrc = {},
  soundOffText = "Turn sound off",
  soundOnText = "Turn sound on",
  emblem = DEFAULT_EMBLEM_PATHS,
  menuButtonClassName = "",
}: {
  brand?: string;
  homeAriaLabel?: string;
  navItems?: NavLinkItem[];
  socials?: SocialItem[];
  copyright?: string;
  note?: string;
  legalLinks?: LegalLinkItem[];
  credit?: string;
  creditHref?: string;
  menuText?: string;
  closeText?: string;
  sound?: boolean;
  soundSrc?: Partial<Record<"hover" | "click" | "toggleOn" | "toggleOff", string>>;
  soundOffText?: string;
  soundOnText?: string;
  emblem?: string[];
  menuButtonClassName?: string;
}) {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const dialogRef = useRef<HTMLDivElement>(null);
  const soundEnabledRef = useRef(true);
  const interactedRef = useRef(false);
  const audioCacheRef = useRef<Record<string, HTMLAudioElement>>({});

  useMenuDialog(open, dialogRef, () => setOpen(false));

  const playSound = (
    key: "hover" | "click" | "toggleOn" | "toggleOff",
    force = false,
  ) => {
    if (!sound || !interactedRef.current || (!soundEnabledRef.current && !force)) return;
    const url = soundSrc[key];
    if (!url) return;
    const audio =
      audioCacheRef.current[key] ??
      (audioCacheRef.current[key] = new Audio(resolveMediaSrc(url)));
    audio.volume = 0.5;
    audio.currentTime = 0;
    audio.play().catch(() => undefined);
  };

  const playSoundRef = useRef(playSound);
  useEffect(() => {
    playSoundRef.current = playSound;
  });

  useEffect(() => {
    if (!sound) return;
    let lastTarget: Element | null = null;
    const markInteracted = () => {
      interactedRef.current = true;
    };
    const onOver = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target.closest("a,button") : null;
      if (target !== lastTarget) {
        lastTarget = target;
        if (target && !target.hasAttribute("data-sound-toggle")) {
          playSoundRef.current("hover");
        }
      }
    };
    const onClick = (e: MouseEvent) => {
      interactedRef.current = true;
      const target = e.target instanceof Element ? e.target.closest("a,button") : null;
      if (target && !target.hasAttribute("data-sound-toggle")) {
        playSoundRef.current("click");
      }
    };
    document.addEventListener("pointerdown", markInteracted, true);
    document.addEventListener("keydown", markInteracted, true);
    document.addEventListener("pointerover", onOver);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerdown", markInteracted, true);
      document.removeEventListener("keydown", markInteracted, true);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick, true);
    };
  }, [sound]);

  return (
    <>
      <nav
        aria-label="Main"
        className="pointer-events-none fixed inset-x-0 top-0 z-[80] flex items-center justify-between px-[clamp(1.5rem,3.3vw,3rem)] pt-[clamp(1.25rem,2vw,1.75rem)] text-primary mix-blend-difference"
      >
        <a href="#hero" aria-label={homeAriaLabel ?? brand} className="pointer-events-auto">
          <EmblemSvg paths={emblem} className="h-[clamp(2.25rem,3.3vw,3rem)] w-auto" />
        </a>
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? closeText : menuText}
          onClick={() => setOpen((prev) => !prev)}
          className={`pointer-events-auto relative flex size-[2.75rem] items-center justify-center lg:size-[3rem] ${menuButtonClassName}`.trim()}
        >
          <div
            aria-hidden="true"
            className={`absolute h-[0.25rem] w-[1.75rem] rounded-[1px] bg-current transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
              open
                ? "w-[1.25rem] rotate-45"
                : "-translate-y-[0.3rem] translate-x-[0.15rem] -skew-x-[35deg]"
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute h-[0.25rem] w-[1.75rem] rounded-[1px] bg-current transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
              open
                ? "w-[1.25rem] -rotate-45"
                : "translate-y-[0.3rem] -translate-x-[0.15rem] -skew-x-[35deg]"
            }`}
          />
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={menuText}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-background text-foreground"
          >
            <PebbleOverlay blend="overlay" opacity={0.35} />
            <div className="relative flex flex-1 flex-col items-center justify-center px-[var(--gutter)] pb-[2rem] pt-[6rem]">
              <ul className="flex max-w-[78rem] flex-col items-center gap-y-[0.25rem] lg:flex-row lg:flex-wrap lg:justify-center lg:gap-x-[clamp(2rem,4.2vw,4rem)] lg:gap-y-[0.5rem]">
                {navItems.map((item, idx) => (
                  <motion.li
                    key={`${idx}-${item.href}`}
                    initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.7,
                      ease: MENU_EASE,
                      delay: 0.04 + idx * 0.03,
                    }}
                  >
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`block pb-[0.08em] font-[family-name:var(--font-heading)] text-[length:clamp(2.75rem,6.5vw,7rem)] font-[800] uppercase leading-[1.05] transition-colors duration-300 hover:text-foreground focus-visible:text-foreground ${
                        idx === 0 ? "text-foreground" : "text-foreground/50"
                      }`}
                    >
                      {item.name}
                    </a>
                  </motion.li>
                ))}
              </ul>

              {socials.length > 0 && (
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.7,
                    ease: MENU_EASE,
                    delay: 0.1 + navItems.length * 0.03,
                  }}
                  className="mt-[clamp(2.5rem,5vw,4.5rem)] flex items-center gap-[clamp(1.75rem,2.6vw,2.5rem)]"
                >
                  {socials.map((item, idx) => {
                    const isExternal = /^https?:\/\//i.test(item.href);
                    return (
                      <a
                        key={`${idx}-${item.label}`}
                        href={item.href}
                        aria-label={item.label}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        className="size-[clamp(2rem,3.2vw,2.875rem)] text-foreground/60 transition-colors duration-300 hover:text-foreground"
                      >
                        <SocialIcon icon={item.icon} />
                      </a>
                    );
                  })}
                </motion.div>
              )}
            </div>

            <div className="relative grid grid-cols-1 justify-items-center gap-[0.75rem] px-[clamp(1.5rem,3.3vw,3rem)] pb-[clamp(1.5rem,2.6vw,2.5rem)] text-[length:var(--text-small)] text-foreground/60 lg:grid-cols-3 lg:items-end">
              <div className="flex gap-[1.25rem] lg:justify-self-start">
                <p>{copyright}</p>
                <p>{note}</p>
              </div>
              <div className="flex gap-[1.25rem]">
                {legalLinks.map((item, idx) => {
                  const isExternal = /^https?:\/\//i.test(item.href);
                  return (
                    <a
                      key={`${idx}-${item.text}`}
                      href={item.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="transition-colors duration-300 hover:text-foreground"
                    >
                      {item.text}
                    </a>
                  );
                })}
              </div>
              {creditHref ? (
                <a
                  href={creditHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors duration-300 hover:text-foreground lg:justify-self-end"
                >
                  {credit}
                </a>
              ) : (
                <p className="lg:justify-self-end">{credit}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {sound && (
        <button
          type="button"
          data-sound-toggle=""
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? soundOffText : soundOnText}
          onClick={() => {
            const next = !soundEnabledRef.current;
            soundEnabledRef.current = next;
            setSoundEnabled(next);
            playSound(next ? "toggleOn" : "toggleOff", true);
          }}
          className="fixed bottom-[1.5rem] right-[1.5rem] z-[75] flex size-[2.5rem] items-center justify-center rounded-full bg-foreground/25 text-foreground backdrop-blur-md"
        >
          <div aria-hidden="true" className="flex h-[0.75rem] items-end gap-[2px]">
            {[0, 1, 2, 3].map((idx) => (
              <motion.div
                key={idx}
                className="w-[2px] rounded-[1px] bg-current"
                initial={false}
                animate={
                  soundEnabled && !reducedMotion
                    ? { height: ["18%", "95%"] }
                    : { height: soundEnabled ? "60%" : "25%" }
                }
                transition={
                  soundEnabled && !reducedMotion
                    ? {
                        duration: 0.85,
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatType: "reverse",
                        delay: idx * 0.18,
                      }
                    : { duration: 0.2 }
                }
              />
            ))}
          </div>
        </button>
      )}
    </>
  );
}

