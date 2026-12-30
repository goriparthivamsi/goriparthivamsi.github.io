import Reveal from "./Reveal";

export default function Education() {
  return (
    <section id="education" className="section split" aria-labelledby="education-title">
      <Reveal>
        <h2 id="education-title">Education</h2>
      </Reveal>
      <div className="education">
        <Reveal>
          <div>
            <h3>Master of Science, Computer Science and Information Technology</h3>
            <p>Wilmington University, 2017. GPA 3.62 / 4.0</p>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div>
            <h3>Certifications</h3>
            <ul>
              <li>AWS Certified Solutions Architect – Associate (SAA)</li>
              <li>AWS Certified Solutions Architect – Professional (SAP)</li>
              <li>Google Cloud Associate Cloud Engineer (in progress)</li>
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
