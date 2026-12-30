import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { revealTransition } from "../motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger delay in seconds. */
  delay?: number;
}

/**
 * Blur-fade scroll reveal (Magic UI pattern, run on Motion's whileInView).
 * Content is fully laid out from the first frame — the animation only adds a
 * starting frame, so nothing shifts and nothing is hidden if it never runs.
 */
export default function Reveal({ children, className, delay = 0 }: RevealProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 26, filter: "blur(6px)" }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ ...revealTransition, delay }}
    >
      {children}
    </motion.div>
  );
}
