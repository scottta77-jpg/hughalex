import { claimReady } from "./webildReady";

const bus = new EventTarget();
const state = { claimed: false, ready: false, revealed: false };
let release = () => {};

const onceOrNow = (eventName: string, already: boolean, cb: () => void) => {
  if (already) {
    cb();
    return () => {};
  }
  bus.addEventListener(eventName, cb, { once: true });
  return () => bus.removeEventListener(eventName, cb);
};

export const introSignal = {
  claim: () => {
    if (!state.claimed && !state.revealed) {
      release = claimReady();
    }
    state.claimed = true;
  },
  isClaimed: () => state.claimed,
  isRevealed: () => state.revealed,
  markReady: () => {
    if (!state.ready) {
      state.ready = true;
      bus.dispatchEvent(new Event("ready"));
    }
  },
  reveal: () => {
    if (!state.revealed) {
      state.revealed = true;
      release();
      bus.dispatchEvent(new Event("reveal"));
    }
  },
  onReady: (cb: () => void) => onceOrNow("ready", state.ready, cb),
  onReveal: (cb: () => void) => onceOrNow("reveal", state.revealed, cb),
};

