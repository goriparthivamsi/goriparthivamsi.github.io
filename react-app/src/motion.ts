import BezierEasing from "bezier-easing";

/**
 * Motion tokens — one family for the whole page (Bézier Easing).
 *
 * Reveal:      cubic-bezier(0.16, 1, 0.3, 1)  — easeOutExpo-style, 600–800ms.
 * Micro:       cubic-bezier(0.34, 1.56, 0.64, 1) — gentle overshoot, 200–300ms.
 * Loop/diagram: cubic-bezier(0.45, 0, 0.55, 1) — calm, mechanical.
 * Springs (motion): interactive stiffness 260 / damping 26;
 * the theme toggle uses a bouncier spring (stiffness 500 / damping 24).
 */
export const easeReveal = BezierEasing(0.16, 1, 0.3, 1);
export const easeMicro = BezierEasing(0.34, 1.56, 0.64, 1);
export const easeLoop = BezierEasing(0.45, 0, 0.55, 1);

export const EASE_REVEAL_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";
export const EASE_MICRO_CSS = "cubic-bezier(0.34, 1.56, 0.64, 1)";

export const springSoft = { type: "spring", stiffness: 260, damping: 26 } as const;
export const springBouncy = { type: "spring", stiffness: 500, damping: 24 } as const;

/** Standard scroll-reveal transition (blur-fade, Magic UI pattern via Motion). */
export const revealTransition = { duration: 0.7, ease: easeReveal } as const;
