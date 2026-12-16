import { useEffect, useRef, type RefObject } from "react";
import { useLenis } from "lenis/react";

const FOCUSABLE_SELECTOR =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export const useMenuDialog = (
  isOpen: boolean,
  dialogRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  lockScroll = true,
) => {
  const lenis = useLenis();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    const prevActive =
      document.activeElement instanceof HTMLElement &&
      document.activeElement !== document.body
        ? document.activeElement
        : null;

    if (lockScroll) {
      html.style.overflow = "hidden";
      lenis?.stop();
    }

    const getFocusables = (): HTMLElement[] => {
      const dialog = dialogRef.current;
      if (!dialog) return [];
      const inside = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => !el.closest("[inert]") && el.getClientRects().length > 0,
      );
      return prevActive &&
        !dialog.contains(prevActive) &&
        prevActive.isConnected &&
        prevActive.hasAttribute("aria-expanded")
        ? [prevActive, ...inside]
        : inside;
    };

    const raf = requestAnimationFrame(() => {
      const dialog = dialogRef.current;
      getFocusables()
        .find((el) => dialog?.contains(el))
        ?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = getFocusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const idx = items.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && idx <= 0) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (idx === -1 || idx === items.length - 1)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      if (lockScroll) {
        html.style.overflow = prevOverflow;
        lenis?.start();
      }
      if (prevActive?.isConnected) {
        prevActive.focus({ preventScroll: true });
      }
    };
  }, [isOpen, lenis, lockScroll, dialogRef]);
};

