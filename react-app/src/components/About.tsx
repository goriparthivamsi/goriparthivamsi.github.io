import { useLayoutEffect, useRef } from "react";
import Reveal from "./Reveal";

/* The lead sentence, split into words for the scroll-driven fill.
   "8+ years" is kept as one token with a non-breaking space, as on the original site. */
const LEAD =
  "I have spent 13+ years designing, deploying, and optimizing enterprise cloud infrastructure on AWS, Google Cloud, Azure, and Kubernetes, including 8+ years in the United States.";
const WORDS = LEAD.split(" ");

export default function About() {
  const leadRef = useRef<HTMLParagraphElement>(null);

  /* The About statement fills in word by word at reading pace (ported from site.js). */
  useLayoutEffect(() => {
    const fill = leadRef.current;
    if (!fill) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = Array.from(fill.querySelectorAll<HTMLElement>("[data-word]"));
    const fillWords = () => {
      const box = fill.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = (vh * 0.92 - box.top) / (vh * 0.42 + box.height * 0.5);
      words.forEach((span, i) => {
        const on = Math.max(0, Math.min(1, progress * (words.length + 4) - i));
        span.style.opacity = (0.3 + on * 0.7).toFixed(2);
      });
    };
    window.addEventListener("scroll", fillWords, { passive: true });
    window.addEventListener("resize", fillWords);
    fillWords();
    return () => {
      window.removeEventListener("scroll", fillWords);
      window.removeEventListener("resize", fillWords);
    };
  }, []);

  return (
    <section id="about" className="section about-grid" aria-labelledby="about-title">
      <Reveal>
        <img
          className="portrait"
          src="assets/portrait.jpg"
          width="640"
          height="960"
          alt="Portrait of Venkata Vamsi Goriparthi"
          loading="lazy"
        />
      </Reveal>
      <div className="about">
        <Reveal>
          <h2 id="about-title">About</h2>
        </Reveal>
        <p className="about-lead" ref={leadRef}>
          {WORDS.map((word, i) => (
            <span key={i} data-word>
              {i ? " " : ""}
              {word}
            </span>
          ))}
        </p>
        <p>
          The through-line is infrastructure as code with Terraform and CloudFormation, resilient
          CI/CD, and high-availability disaster recovery. I specialize in chaos engineering,
          multi-cloud observability, container orchestration on EKS, TKGI, Tanzu, and ECS, and
          enterprise platform automation, including Pivotal Cloud Foundry.
        </p>
        <p>
          The live diagram at the top of this page is a simplified model of the cross-region,
          cross-account failover I automated for RDS, DynamoDB and ECS with AWS ARC.
        </p>
        <dl className="facts">
          <div>
            <dt>Looking for</dt>
            <dd>Senior and staff remote SRE and platform roles</dd>
          </div>
          <div>
            <dt>Work authorization</dt>
            <dd>United States, no sponsorship needed</dd>
          </div>
          <div>
            <dt>Based in</dt>
            <dd>Hutto, Texas</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
