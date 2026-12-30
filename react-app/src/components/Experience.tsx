import { Fragment } from "react";
import { roles, type Seg } from "../data";
import Reveal from "./Reveal";

function renderSegs(segs: Seg[]) {
  return segs.map((seg, i) =>
    typeof seg === "string" ? (
      <Fragment key={i}>{seg}</Fragment>
    ) : (
      <strong key={i}>{seg.b}</strong>
    ),
  );
}

export default function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <Reveal>
        <h2 id="experience-title">Experience</h2>
      </Reveal>
      <div className="roles">
        {roles.map((role) => (
          <Reveal key={role.company}>
            <article className="role">
              <header>
                <h3>{role.company}</h3>
                <p className="role-title">{role.title}</p>
                <p className="role-when">
                  <time dateTime={role.start.datetime}>{role.start.label}</time> –{" "}
                  <time dateTime={role.end.datetime}>{role.end.label}</time>
                  {role.note ? (
                    <>
                      <br />
                      {role.note}
                    </>
                  ) : null}
                </p>
              </header>
              <div>
                <ul>
                  {role.bullets.map((bullet, i) => (
                    <li key={i}>{renderSegs(bullet)}</li>
                  ))}
                </ul>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
