import { motion, useReducedMotion } from "motion/react";
import { springBouncy } from "../motion";

export type Theme = "light" | "dark";

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
}

/** Bouncy spring theme switch (Animate UI pattern). */
export default function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const dark = theme === "dark";
  const reduce = useReducedMotion();
  return (
    <button
      className="theme-toggle"
      type="button"
      aria-pressed={dark}
      aria-label={dark ? "Dark, switch to light mode" : "Light, switch to dark mode"}
      onClick={onToggle}
    >
      <motion.span
        className="knob"
        animate={{ x: dark ? 24 : 0 }}
        transition={reduce ? { duration: 0 } : springBouncy}
      >
        <svg
          className="icon-sun"
          viewBox="0 0 24 24"
          width="15"
          height="15"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
        <svg
          className="icon-moon"
          viewBox="0 0 24 24"
          width="15"
          height="15"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z" />
        </svg>
      </motion.span>
    </button>
  );
}
