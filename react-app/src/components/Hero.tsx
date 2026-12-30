import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { createStream, type Stream, type StreamState } from "../lib/stream";
import { easeReveal } from "../motion";

const RESULTS: { strong: string; rest: string }[] = [
  { strong: "Zero data loss", rest: "in disaster recovery, with automated failover across regions and accounts" },
  { strong: "50% lower MTTR", rest: "with OpenTelemetry, Amazon Managed Grafana and Dynatrace" },
  { strong: "40% automation gain", rest: "in platform upkeep with Concourse CI/CD at Wells Fargo" },
  { strong: "15% less downtime", rest: "through Chaos Monkey on Kubernetes and AWS" },
];

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<Stream | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const [state, setState] = useState<StreamState>("primary");
  const [status, setStatus] = useState("Primary region is serving traffic");
  const [btnLabel, setBtnLabel] = useState("Take it offline");
  const [btnBusy, setBtnBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (canvasRef.current) {
      streamRef.current = createStream(canvasRef.current);
    }
    return () => {
      streamRef.current?.destroy();
      streamRef.current = null;
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const setPanel = (next: StreamState, message: string) => {
    setState(next);
    setStatus(message);
    streamRef.current?.set(next);
  };

  const onFailoverClick = () => {
    if (state === "fault") return;
    if (state === "standby") {
      setPanel("primary", "Primary region is serving traffic");
      setBtnLabel("Take it offline");
      return;
    }
    setPanel("fault", "Primary region is down. Rerouting");
    setBtnBusy(true);
    timerRef.current = window.setTimeout(() => {
      setPanel("standby", "Standby took over. No data lost");
      setBtnLabel("Restore primary");
      setBtnBusy(false);
    }, 1500);
  };

  const onPauseClick = () => {
    const next = !paused;
    setPaused(next);
    streamRef.current?.pause(next);
  };

  const rise = (delay: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 20 },
    animate: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: easeReveal },
  });

  const line = (delay: number) => ({
    initial: reduce
      ? { opacity: 0 }
      : { opacity: 0, y: "110%", filter: "blur(10px)" },
    animate: reduce
      ? { opacity: 1 }
      : { opacity: 1, y: "0%", filter: "blur(0px)" },
    transition: { duration: 1, delay, ease: easeReveal },
  });

  return (
    <section
      className={`hero${paused ? " is-paused" : ""}`}
      aria-labelledby="hero-title"
      data-state={state}
    >
      <div className="stage" aria-hidden="true">
        <canvas ref={canvasRef}></canvas>
        <span className="tag tag-traffic">Traffic</span>
        <span className="tag tag-route">Routing control</span>
        <span className="tag tag-region tag-primary">Primary region</span>
        <span className="tag tag-region tag-standby">Standby region</span>
        <span className="tag node p n1">ECS</span>
        <span className="tag node p n2">RDS</span>
        <span className="tag node p n3">DynamoDB</span>
        <span className="tag node s n1">ECS</span>
        <span className="tag node s n2">RDS</span>
        <span className="tag node s n3">DynamoDB</span>
      </div>
      <div className="wrap hero-copy">
        <motion.div className="control js-only" {...rise(0.1)}>
          <p className="control-status">
            <i aria-hidden="true"></i>
            <span role="status">{status}</span>
          </p>
          <button
            className="control-btn"
            type="button"
            aria-disabled={btnBusy || undefined}
            onClick={onFailoverClick}
          >
            {btnLabel}
          </button>
          <button
            className="control-pause"
            type="button"
            aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={onPauseClick}
          >
            <svg className="icon-pause" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
              <rect x="3" y="2" width="3.5" height="12" rx="1" />
              <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
            </svg>
            <svg className="icon-play" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
              <path d="M4 2.2v11.6c0 .5.5.8.9.5l8.6-5.8a.6.6 0 0 0 0-1L4.9 1.7A.6.6 0 0 0 4 2.2z" />
            </svg>
          </button>
        </motion.div>
        <div className="hero-grid">
          <h1 id="hero-title" tabIndex={-1}>
            <span className="line">
              <motion.span {...line(0.2)}>Regions fail.</motion.span>
            </span>{" "}
            <span className="line">
              <motion.span className="quiet" {...line(0.34)}>
                Traffic shouldn’t.
              </motion.span>
            </span>
          </h1>
          <motion.div className="hero-side" {...rise(0.55)}>
            <p className="lede">
              I’m <strong>Venkata Vamsi Goriparthi</strong>, a senior site reliability engineer. I
              design and operate the cloud platforms enterprises run on, and the disaster recovery
              that keeps them up.
            </p>
            <div className="actions">
              <a className="btn btn-primary" href="/resume.pdf" download="Venkata-Vamsi-Goriparthi-Resume.pdf">
                Download résumé
              </a>
              <a className="btn" href="#contact">
                Contact me
              </a>
            </div>
          </motion.div>
        </div>
        <h2 className="visually-hidden">Selected results</h2>
        <motion.ul className="results" {...rise(0.75)}>
          {RESULTS.map((r) => (
            <li key={r.strong}>
              <strong>{r.strong}</strong> {r.rest}
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
