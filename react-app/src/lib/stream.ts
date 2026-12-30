/* Live traffic stream, ported from the original site's js/site.js.
   State goes primary -> fault -> standby -> primary. The canvas draws one
   ribbon of strands per path, with requests as dots riding on it. */

export type StreamState = "primary" | "fault" | "standby";
type RegionName = "primary" | "standby";

interface Region {
  fill: number;
  drain: number;
  live: boolean;
}

interface Dot {
  u: number;
  s: number;
  v: number;
  r: number;
  hold: number;
  route: RegionName;
}

export interface Stream {
  set: (next: StreamState) => void;
  pause: (value: boolean) => void;
  destroy: () => void;
}

export function createStream(canvas: HTMLCanvasElement): Stream | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let W = 0;
  let H = 0;
  const split = 0.3;
  const nodes = [0.56, 0.74, 0.92];
  const Y = { trunk: 0.5, primary: 0.25, standby: 0.75 };
  let time = 4;
  let last = 0;
  let raf = 0;
  let paused = false;
  let visible = true;
  let destroyed = false;
  let state: StreamState = "primary";
  let active: RegionName = "primary";
  let fault = 0;
  /* fill: how far traffic has advanced along a region. drain: how far its tail has left. */
  const region: Record<RegionName, Region> = {
    primary: { fill: 1.3, drain: -0.3, live: true },
    standby: { fill: -0.3, drain: -0.3, live: false },
  };
  let dots: Dot[] = [];
  const colors: Record<"ink" | "live" | "fault", number[]> = {
    ink: [0, 0, 0],
    live: [0, 0, 0],
    fault: [0, 0, 0],
  };

  const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function smooth(a: number, b: number, v: number) {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  }

  function energy(name: "trunk" | RegionName, u: number) {
    if (name === "trunk") return 1 - fault * 0.35;
    const r = region[name];
    const v = (u - split) / (1 - split);
    return Math.min(clamp((r.fill - v) / 0.2), clamp((v - r.drain) / 0.2));
  }

  function pinch(u: number) {
    let p = 0.86 * Math.exp(-Math.pow((u - split) / 0.045, 2));
    for (let i = 0; i < nodes.length; i++)
      p = Math.max(p, 0.8 * Math.exp(-Math.pow((u - nodes[i]) / 0.032, 2)));
    return 1 - p;
  }

  function yAt(name: "trunk" | RegionName, u: number, s: number) {
    const target = Y[name];
    const c = Y.trunk + (target - Y.trunk) * smooth(split, split + 0.17, u);
    const e = energy(name, u);
    const amp = H * 0.155 * pinch(u) * (0.22 + 0.78 * e);
    const wave =
      s * Math.cos(u * 11 - time * 0.55 + s * 1.1) +
      0.3 * Math.sin(u * 19 - time * 0.9 + s * 2.6);
    const shake =
      name === "primary" ? fault * Math.sin(u * 90 + s * 31 + time * 5) * H * 0.012 : 0;
    return c * H + amp * wave + shake;
  }

  function readColors() {
    const css = getComputedStyle(root);
    (["ink", "live", "fault"] as const).forEach((k) => {
      const hex = css.getPropertyValue("--" + k).trim().slice(1);
      colors[k] = [0, 2, 4].map((i) => parseInt(hex.substr(i, 2), 16));
    });
  }

  function rgba(a: number[], b: number[], t: number, alpha: number) {
    return (
      "rgba(" +
      a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",") +
      "," +
      alpha.toFixed(3) +
      ")"
    );
  }

  function ribbon(name: "trunk" | RegionName, from: number, to: number) {
    const g = ctx!.createLinearGradient(from * W, 0, to * W, 0);
    const broken = name === "primary" && state !== "primary";
    for (let i = 0; i <= 14; i++) {
      const u = from + ((to - from) * i) / 14;
      const e = energy(name, u);
      g.addColorStop(i / 14, rgba(broken ? colors.fault : colors.ink, colors.live, e, 0.2 + 0.38 * e));
    }
    ctx!.strokeStyle = g;
    ctx!.lineWidth = 1;
    const strands = W < 700 ? 18 : 34;
    const step = Math.max(6, W / 170) / W;
    for (let i = 0; i < strands; i++) {
      const s = (i / (strands - 1)) * 2 - 1;
      ctx!.beginPath();
      for (let u = from; u < to + step; u += step) {
        const x = Math.min(u, to);
        if (u === from) ctx!.moveTo(x * W, yAt(name, x, s));
        else ctx!.lineTo(x * W, yAt(name, x, s));
      }
      ctx!.stroke();
    }
  }

  function draw() {
    if (!W) return;
    ctx!.clearRect(0, 0, W, H);
    ribbon("standby", split, 1);
    ribbon("primary", split, 1);
    ribbon("trunk", 0, split);
    [false, true].forEach((lost) => {
      ctx!.fillStyle = rgba(lost ? colors.fault : colors.live, colors.live, 0, 1);
      ctx!.beginPath();
      dots.forEach((d) => {
        const isLost = d.route === "primary" && state !== "primary" && d.u > split;
        if (isLost !== lost) return;
        const x = d.u * W;
        const y = yAt(d.u < split ? "trunk" : d.route, d.u, d.s);
        ctx!.moveTo(x + d.r, y);
        ctx!.arc(x, y, d.r, 0, 6.2832);
      });
      ctx!.fill();
    });
  }

  function step(dt: number) {
    time += dt;
    fault += ((state === "fault" ? 1 : 0) - fault) * Math.min(1, dt * 5);
    (["primary", "standby"] as RegionName[]).forEach((k) => {
      const r = region[k];
      if (r.live) r.fill = Math.min(1.3, r.fill + dt * 0.95);
      else r.drain = Math.min(1.3, r.drain + dt * 1.1);
    });
    dots.forEach((d) => {
      const before = d.u;
      d.u += d.v * dt * (d.u > split && !region[d.route].live ? 3.2 : 1);
      if (before < split) {
        /* No healthy region yet: requests wait at the routing control. */
        if (state === "fault") d.u = Math.min(d.u, Math.max(before, split - d.hold));
        else if (d.u >= split) d.route = active;
      }
      if (d.u > 1.02) {
        d.u = -0.02;
        d.route = active;
      }
    });
  }

  function frame(now: number) {
    raf = 0;
    step(Math.min(0.05, (now - last) / 1000 || 0.016));
    last = now;
    draw();
    play();
  }

  function play() {
    if (raf || paused || !visible || document.hidden || reduceMotion.matches || destroyed) return;
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    window.cancelAnimationFrame(raf);
    raf = 0;
  }

  /* Jump straight to the end of a transition when nothing is moving. */
  function settle() {
    fault = state === "fault" ? 1 : 0;
    (["primary", "standby"] as RegionName[]).forEach((k) => {
      const r = region[k];
      if (r.live) r.fill = 1.3;
      else r.drain = 1.3;
    });
    dots.forEach((d) => {
      if (state !== "fault") d.route = active;
      else if (d.u > split) d.u = Math.random() * split;
    });
    draw();
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = box.width;
    H = box.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const want = Math.round(Math.max(130, Math.min(420, W / 3.4)));
    while (dots.length < want) {
      dots.push({
        u: Math.random(),
        s: Math.random() * 2 - 1,
        v: 0.07 + Math.random() * 0.09,
        r: 0.9 + Math.random() * 1.5,
        hold: 0.004 + Math.random() * 0.09,
        route: active,
      });
    }
    dots.length = want;
    draw();
  }

  readColors();
  resize();
  const resizeObserver = window.ResizeObserver ? new ResizeObserver(resize) : null;
  if (resizeObserver) resizeObserver.observe(canvas);
  else window.addEventListener("resize", resize);
  const themeObserver = new MutationObserver(() => {
    readColors();
    draw();
  });
  themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  const intersectionObserver = window.IntersectionObserver
    ? new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible) play();
        else stop();
      })
    : null;
  if (intersectionObserver) intersectionObserver.observe(canvas);
  const onVisibility = () => {
    if (document.hidden) stop();
    else play();
  };
  document.addEventListener("visibilitychange", onVisibility);
  const onMotionChange = () => {
    stop();
    play();
  };
  if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", onMotionChange);
  play();

  return {
    set(next: StreamState) {
      state = next;
      if (next !== "fault") {
        const other: RegionName = next === "primary" ? "standby" : "primary";
        active = next;
        region[next] = { fill: 0, drain: -0.3, live: true };
        if (region[other].live) region[other] = { fill: 1.3, drain: -0.2, live: false };
      } else {
        region.primary = { fill: 1.3, drain: -0.2, live: false };
      }
      if (paused || reduceMotion.matches) settle();
    },
    pause(value: boolean) {
      paused = value;
      if (value) stop();
      else play();
    },
    destroy() {
      destroyed = true;
      stop();
      resizeObserver?.disconnect();
      themeObserver.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (reduceMotion.removeEventListener)
        reduceMotion.removeEventListener("change", onMotionChange);
      if (!resizeObserver) window.removeEventListener("resize", resize);
    },
  };
}
