import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EMAIL } from "../data";
import { easeMicro } from "../motion";
import Reveal from "./Reveal";

function legacyCopy(text: string): boolean {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "0";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.focus();
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      /* fall through to the legacy path */
    }
  }
  if (legacyCopy(text)) return;
  throw new Error("copy failed");
}

/** Contact section with the Magic UI-style animated copy-email button. */
export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");
  const timerRef = useRef<number | undefined>(undefined);
  const reduce = useReducedMotion();

  const onCopy = () => {
    copyText(EMAIL)
      .then(() => {
        setCopied(true);
        setStatus("Email copied to clipboard.");
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {
        setStatus("Email address: " + EMAIL);
      });
  };

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <Reveal>
          <h2 id="contact-title">Contact</h2>
        </Reveal>
        <p className="contact-lead">
          I’m open to senior and staff remote SRE and platform roles. Email is the fastest way to
          reach me.
        </p>
        <p className="contact-email">
          <a href={"mailto:" + EMAIL}>{EMAIL}</a>
        </p>
        <div className="actions">
          <button className="btn btn-primary js-only" type="button" onClick={onCopy}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={copied ? "copied" : "copy"}
                className="copy-btn-label"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(2px)" }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, filter: "blur(2px)" }}
                transition={{ duration: 0.25, ease: easeMicro }}
              >
                {copied ? (
                  <>
                    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.5 8.5l3.5 3.5 7-8" />
                    </svg>
                    Copied
                  </>
                ) : (
                  "Copy email"
                )}
              </motion.span>
            </AnimatePresence>
          </button>
          <a className="btn" href="/resume.pdf" download="Venkata-Vamsi-Goriparthi-Resume.pdf">
            Download résumé
          </a>
          <a className="btn" href="resume.html">
            View résumé
          </a>
          <a
            className="btn"
            href="https://www.linkedin.com/in/goriparthi8620/"
            target="_blank"
            rel="me noopener noreferrer"
          >
            LinkedIn <span className="visually-hidden">(opens in a new tab)</span>
          </a>
          <a
            className="btn"
            href="https://github.com/goriparthivamsi"
            target="_blank"
            rel="me noopener noreferrer"
          >
            GitHub <span className="visually-hidden">(opens in a new tab)</span>
          </a>
        </div>
        <p className="copy-status" role="status" aria-live="polite">
          {status}
        </p>
        <p className="colophon">© 2026 Venkata Vamsi Goriparthi</p>
      </div>
    </section>
  );
}
