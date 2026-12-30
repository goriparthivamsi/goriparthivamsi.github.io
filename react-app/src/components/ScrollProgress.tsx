import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/** Thin scroll progress bar at the very top (Magic UI pattern). */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="scroll-progress"
      style={{ scaleX: reduce ? scrollYProgress : smooth }}
      aria-hidden="true"
    />
  );
}
