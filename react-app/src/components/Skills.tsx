import { motion, useReducedMotion } from "motion/react";
import { skills } from "../data";
import Reveal from "./Reveal";
import { revealTransition } from "../motion";

/**
 * Each skill row is itself the Motion element (the stylesheet styles
 * `.skills div` directly, so no wrapper may sit between the <dl> and the row).
 */
export default function Skills() {
  const reduce = useReducedMotion();
  return (
    <section id="skills" className="section split" aria-labelledby="skills-title">
      <Reveal>
        <h2 id="skills-title">Skills</h2>
      </Reveal>
      <dl className="skills">
        {skills.map((skill, i) => (
          <motion.div
            key={skill.group}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 26, filter: "blur(6px)" }}
            whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ ...revealTransition, delay: Math.min(i * 0.05, 0.3) }}
          >
            <dt>{skill.group}</dt>
            <dd>{skill.items}</dd>
          </motion.div>
        ))}
      </dl>
    </section>
  );
}
