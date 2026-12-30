import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import NumberFlow, { type Format } from "@number-flow/react";
import Reveal from "./Reveal";

interface Stat {
  value: number;
  suffix?: string;
  label: string;
  format?: Format;
}

const STATS: Stat[] = [
  { value: 13, suffix: "+", label: "Years of experience" },
  { value: 45, label: "AWS accounts" },
  { value: 23, label: "Terraform modules" },
  {
    value: 99.9,
    suffix: "%",
    label: "Uptime",
    format: { minimumFractionDigits: 1, maximumFractionDigits: 1 },
  },
];

/**
 * Stats strip under the hero. Digits roll with NumberFlow the first time the
 * strip scrolls into view; before that (and for reduced motion) the final
 * values are simply shown.
 */
export default function Stats() {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);

  return (
    <section aria-label="Career highlights">
      <Reveal>
        <ul className="stats" ref={ref}>
          {STATS.map((stat) => (
            <li key={stat.label}>
              <span className="stat-value">
                <span aria-hidden="true">
                  <NumberFlow value={started ? stat.value : 0} format={stat.format} />
                  {stat.suffix ?? ""}
                </span>
                <span className="visually-hidden">
                  {stat.value}
                  {stat.suffix ?? ""}
                </span>
              </span>
              <p className="stat-label">{stat.label}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
