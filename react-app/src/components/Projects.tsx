import { useCallback, type MouseEvent } from "react";
import Reveal from "./Reveal";

/**
 * Project cards with a cursor-following spotlight (Affect UI pattern):
 * a soft radial highlight tracks the pointer via the --mx/--my custom
 * properties consumed by the .project::after rule in the stylesheet.
 */
export default function Projects() {
  const onMouseMove = useCallback((event: MouseEvent<HTMLElement>) => {
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - box.left}px`);
    el.style.setProperty("--my", `${event.clientY - box.top}px`);
  }, []);

  return (
    <section id="projects" className="section split" aria-labelledby="projects-title">
      <Reveal>
        <h2 id="projects-title">Projects</h2>
      </Reveal>
      <div>
        <Reveal>
          <article className="project" onMouseMove={onMouseMove}>
            <h3>certagility</h3>
            <p>
              An open-source certificate-lifecycle management tool: tracking, renewal automation,
              and visibility for TLS certificates before they expire and cause outages. Born out of
              a decade of automating certificate lifecycles at enterprise scale (ACM, Secrets
              Manager, KMS).
            </p>
            <a
              className="btn"
              href="https://github.com/goriparthivamsi/certagility"
              target="_blank"
              rel="noopener noreferrer"
            >
              View certagility on GitHub{" "}
              <span className="visually-hidden">(opens in a new tab)</span>
            </a>
          </article>
        </Reveal>
        <p className="more-work">
          More projects, SRE interview-prep notes, and experiments are on{" "}
          <a href="https://github.com/goriparthivamsi" target="_blank" rel="me noopener noreferrer">
            my GitHub profile<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
          .
        </p>
      </div>
    </section>
  );
}
