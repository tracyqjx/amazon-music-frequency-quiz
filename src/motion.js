/**
 * Frequency motion identity — Premium / Calm
 * Ethereal, controlled, no bounce. Gas-like ambient (glow), rigid UI chrome.
 */
export const ease = {
  /** Signature — 80% of UI motion */
  out: [0.22, 1, 0.36, 1],
  /** Premium Material-adjacent */
  premium: [0.4, 0, 0.2, 1],
  /** Exits */
  in: [0.3, 0, 1, 1],
  /** Ambient loops */
  ambient: [0.45, 0.05, 0.55, 0.95]
};

export const dur = {
  micro: 0.16,
  quick: 0.28,
  standard: 0.45,
  slow: 0.7,
  reveal: 0.95
};

/** Screen enter — from below, soft */
export const screenEnter = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: dur.standard, ease: ease.out }
};

/** Dramatic reveal enter */
export const revealEnter = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: dur.quick, ease: ease.premium }
};

/** Stagger children for assembled entrances */
export const stagger = (delayChildren = 0.08, staggerChildren = 0.07) => ({
  animate: {
    transition: { delayChildren, staggerChildren }
  }
});

export const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 }
};

export const fadeScale = {
  initial: { opacity: 0, scale: 0.94 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 }
};

export const reducedMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.01 }
};
