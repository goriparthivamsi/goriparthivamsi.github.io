/* Theme, mobile menu, in-page navigation, live traffic hero, and copy-email. */
(function () {
  var root = document.documentElement;
  var toggle = document.querySelector("[data-theme-toggle]");
  var navToggle = document.querySelector("[data-nav-toggle]");
  var nav = document.getElementById("site-nav");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#site-nav a[href^="#"]'));

  function storedTheme() {
    try {
      return localStorage.getItem("theme");
    } catch (err) {
      return null;
    }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var dark = theme === "dark";
    if (!toggle) return;
    toggle.setAttribute("aria-pressed", dark ? "true" : "false");
    toggle.setAttribute("aria-label", dark ? "Dark, switch to light mode" : "Light, switch to dark mode");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#07110f" : "#e4ece7");
  }

  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", next);
      } catch (err) { /* keep the visual choice even if storage is blocked */ }
      applyTheme(next);
    });
  }

  var scheme = window.matchMedia("(prefers-color-scheme: dark)");
  if (scheme.addEventListener) {
    scheme.addEventListener("change", function (event) {
      if (!storedTheme()) applyTheme(event.matches ? "dark" : "light");
    });
  }

  function setMenu(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    var label = navToggle.querySelector("[data-nav-label]");
    if (label) label.textContent = open ? "Close" : "Menu";
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") !== "true";
      setMenu(open);
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus();
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && navToggle && navToggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      navToggle.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (!nav || !navToggle) return;
    if (navToggle.getAttribute("aria-expanded") !== "true") return;
    if (nav.contains(event.target) || navToggle.contains(event.target)) return;
    setMenu(false);
  });

  function markCurrent(id) {
    navLinks.forEach(function (link) {
      if (id && link.getAttribute("href") === "#" + id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  function focusTarget(id) {
    var target = document.getElementById(id);
    if (!target) return;
    var heading = target.querySelector("h1, h2") || target;
    if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function scrollBehavior() {
    return reduceMotion.matches ? "auto" : "smooth";
  }

  function scrollToId(id) {
    var target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    if (history.pushState) history.pushState(null, "", "#" + id);
    focusTarget(id);
    markCurrent(id);
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      setMenu(false);
      scrollToId(link.getAttribute("href").slice(1));
    });
  });

  var brand = document.querySelector(".brand");
  if (brand) {
    brand.addEventListener("click", function (event) {
      event.preventDefault();
      setMenu(false);
      var top = document.getElementById("top");
      if (top) top.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      if (history.pushState) history.pushState(null, "", location.pathname + location.search);
      focusTarget("top");
      markCurrent("");
    });
  }

  var sections = navLinks.map(function (link) {
    return document.getElementById(link.getAttribute("href").slice(1));
  }).filter(Boolean);

  function updateCurrent() {
    if (window.scrollY < 48) {
      markCurrent("");
      return;
    }
    var line = 140;
    var current = "";
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= line) current = section.id;
    });
    markCurrent(current);
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateCurrent();
      ticking = false;
    });
  }, { passive: true });
  updateCurrent();

  /* Live traffic hero. State goes primary -> fault -> standby -> primary.
     The canvas draws one ribbon of strands per path, with requests as dots riding on it. */
  function createStream(canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return null;
    var W = 0, H = 0, split = 0.3, nodes = [0.56, 0.74, 0.92];
    var Y = { trunk: 0.5, primary: 0.25, standby: 0.75 };
    var time = 4, last = 0, raf = 0, paused = false, visible = true;
    var state = "primary", active = "primary", fault = 0;
    /* fill: how far traffic has advanced along a region. drain: how far its tail has left. */
    var region = {
      primary: { fill: 1.3, drain: -0.3, live: true },
      standby: { fill: -0.3, drain: -0.3, live: false }
    };
    var dots = [], colors = {};

    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function smooth(a, b, v) { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }

    function energy(name, u) {
      if (name === "trunk") return 1 - fault * 0.35;
      var r = region[name], v = (u - split) / (1 - split);
      return Math.min(clamp((r.fill - v) / 0.2), clamp((v - r.drain) / 0.2));
    }

    function pinch(u) {
      var p = 0.86 * Math.exp(-Math.pow((u - split) / 0.045, 2));
      for (var i = 0; i < nodes.length; i++) p = Math.max(p, 0.8 * Math.exp(-Math.pow((u - nodes[i]) / 0.032, 2)));
      return 1 - p;
    }

    function yAt(name, u, s) {
      var target = Y[name];
      var c = Y.trunk + (target - Y.trunk) * smooth(split, split + 0.17, u);
      var e = energy(name, u);
      var amp = H * 0.155 * pinch(u) * (0.22 + 0.78 * e);
      var wave = s * Math.cos(u * 11 - time * 0.55 + s * 1.1) + 0.3 * Math.sin(u * 19 - time * 0.9 + s * 2.6);
      var shake = name === "primary" ? fault * Math.sin(u * 90 + s * 31 + time * 5) * H * 0.012 : 0;
      return c * H + amp * wave + shake;
    }

    function readColors() {
      var css = getComputedStyle(root);
      ["ink", "live", "fault"].forEach(function (k) {
        var hex = css.getPropertyValue("--" + k).trim().slice(1);
        colors[k] = [0, 2, 4].map(function (i) { return parseInt(hex.substr(i, 2), 16); });
      });
    }

    function rgba(a, b, t, alpha) {
      return "rgba(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(",") + "," + alpha.toFixed(3) + ")";
    }

    function ribbon(name, from, to) {
      var g = ctx.createLinearGradient(from * W, 0, to * W, 0), i, s, u;
      var broken = name === "primary" && (state !== "primary");
      for (i = 0; i <= 14; i++) {
        u = from + (to - from) * i / 14;
        var e = energy(name, u);
        g.addColorStop(i / 14, rgba(broken ? colors.fault : colors.ink, colors.live, e, 0.2 + 0.38 * e));
      }
      ctx.strokeStyle = g;
      ctx.lineWidth = 1;
      var strands = W < 700 ? 18 : 34, step = Math.max(6, W / 170) / W;
      for (i = 0; i < strands; i++) {
        s = (i / (strands - 1)) * 2 - 1;
        ctx.beginPath();
        for (u = from; u < to + step; u += step) {
          var x = Math.min(u, to);
          if (u === from) ctx.moveTo(x * W, yAt(name, x, s));
          else ctx.lineTo(x * W, yAt(name, x, s));
        }
        ctx.stroke();
      }
    }

    function draw() {
      if (!W) return;
      ctx.clearRect(0, 0, W, H);
      ribbon("standby", split, 1);
      ribbon("primary", split, 1);
      ribbon("trunk", 0, split);
      [false, true].forEach(function (lost) {
        ctx.fillStyle = rgba(lost ? colors.fault : colors.live, colors.live, 0, 1);
        ctx.beginPath();
        dots.forEach(function (d) {
          var isLost = d.route === "primary" && state !== "primary" && d.u > split;
          if (isLost !== lost) return;
          var x = d.u * W, y = yAt(d.u < split ? "trunk" : d.route, d.u, d.s);
          ctx.moveTo(x + d.r, y);
          ctx.arc(x, y, d.r, 0, 6.2832);
        });
        ctx.fill();
      });
    }

    function step(dt) {
      time += dt;
      fault += ((state === "fault" ? 1 : 0) - fault) * Math.min(1, dt * 5);
      ["primary", "standby"].forEach(function (k) {
        var r = region[k];
        if (r.live) r.fill = Math.min(1.3, r.fill + dt * 0.95);
        else r.drain = Math.min(1.3, r.drain + dt * 1.1);
      });
      dots.forEach(function (d) {
        var before = d.u;
        d.u += d.v * dt * (d.u > split && !region[d.route].live ? 3.2 : 1);
        if (before < split) {
          /* No healthy region yet: requests wait at the routing control. */
          if (state === "fault") d.u = Math.min(d.u, Math.max(before, split - d.hold));
          else if (d.u >= split) d.route = active;
        }
        if (d.u > 1.02) { d.u = -0.02; d.route = active; }
      });
    }

    function frame(now) {
      raf = 0;
      step(Math.min(0.05, (now - last) / 1000 || 0.016));
      last = now;
      draw();
      play();
    }

    function play() {
      if (raf || paused || !visible || document.hidden || reduceMotion.matches) return;
      raf = window.requestAnimationFrame(frame);
    }

    function stop() { window.cancelAnimationFrame(raf); raf = 0; }

    /* Jump straight to the end of a transition when nothing is moving. */
    function settle() {
      fault = state === "fault" ? 1 : 0;
      ["primary", "standby"].forEach(function (k) {
        var r = region[k];
        if (r.live) r.fill = 1.3; else r.drain = 1.3;
      });
      dots.forEach(function (d) {
        if (state !== "fault") d.route = active;
        else if (d.u > split) d.u = Math.random() * split;
      });
      draw();
    }

    function resize() {
      var box = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      W = box.width; H = box.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.round(Math.max(130, Math.min(420, W / 3.4)));
      while (dots.length < want) {
        dots.push({ u: Math.random(), s: Math.random() * 2 - 1, v: 0.07 + Math.random() * 0.09, r: 0.9 + Math.random() * 1.5, hold: 0.004 + Math.random() * 0.09, route: active });
      }
      dots.length = want;
      draw();
    }

    readColors();
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);
    new MutationObserver(function () { readColors(); draw(); }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible) play(); else stop();
      }).observe(canvas);
    }
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else play(); });
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", function () { stop(); play(); });
    play();

    return {
      set: function (next) {
        state = next;
        if (next !== "fault") {
          var other = next === "primary" ? "standby" : "primary";
          active = next;
          region[next] = { fill: 0, drain: -0.3, live: true };
          if (region[other].live) region[other] = { fill: 1.3, drain: -0.2, live: false };
        } else {
          region.primary = { fill: 1.3, drain: -0.2, live: false };
        }
        if (paused || reduceMotion.matches) settle();
      },
      pause: function (value) { paused = value; if (value) stop(); else play(); }
    };
  }

  var panel = document.querySelector("[data-failover]");
  if (panel) {
    var stream = createStream(panel.querySelector("[data-stream]"));
    var failBtn = panel.querySelector("[data-failover-button]");
    var failStatus = panel.querySelector("[data-failover-status]");
    var pauseBtn = panel.querySelector("[data-stream-pause]");
    var setPanel = function (state, message) {
      panel.setAttribute("data-state", state);
      failStatus.textContent = message;
      if (stream) stream.set(state);
    };
    failBtn.addEventListener("click", function () {
      var state = panel.getAttribute("data-state");
      if (state === "fault") return;
      if (state === "standby") {
        setPanel("primary", "Primary region is serving traffic");
        failBtn.textContent = "Take it offline";
        return;
      }
      setPanel("fault", "Primary region is down. Rerouting");
      failBtn.setAttribute("aria-disabled", "true");
      window.setTimeout(function () {
        setPanel("standby", "Standby took over. No data lost");
        failBtn.textContent = "Restore primary";
        failBtn.removeAttribute("aria-disabled");
      }, 1500);
    });
    pauseBtn.addEventListener("click", function () {
      var paused = panel.classList.toggle("is-paused");
      pauseBtn.setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
      if (stream) stream.pause(paused);
    });
  }

  /* The About statement fills in word by word at reading pace. */
  var fill = document.querySelector("[data-fill]");
  if (fill && !reduceMotion.matches) {
    var words = fill.textContent.trim().split(/ +/).map(function (word, i) {
      var span = document.createElement("span");
      span.textContent = (i ? " " : "") + word;
      return span;
    });
    fill.textContent = "";
    words.forEach(function (span) { fill.appendChild(span); });
    var fillWords = function () {
      var box = fill.getBoundingClientRect(), vh = window.innerHeight;
      var progress = (vh * 0.92 - box.top) / (vh * 0.42 + box.height * 0.5);
      words.forEach(function (span, i) {
        var on = Math.max(0, Math.min(1, progress * (words.length + 4) - i));
        span.style.opacity = (0.3 + on * 0.7).toFixed(2);
      });
    };
    window.addEventListener("scroll", fillWords, { passive: true });
    window.addEventListener("resize", fillWords);
    fillWords();
  }

  function copyText(text) {
    function legacy() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "0";
      area.style.left = "0";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.focus();
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(area);
      return ok;
    }
    if (legacy()) return Promise.resolve();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return Promise.reject(new Error("copy failed"));
  }

  var copyBtn = document.querySelector("[data-copy-email]");
  var live = document.querySelector("[data-copy-status]");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-copy-email");
      var original = copyBtn.textContent;
      copyText(email).then(function () {
        copyBtn.textContent = "Copied";
        if (live) live.textContent = "Email copied to clipboard.";
        window.setTimeout(function () { copyBtn.textContent = original; }, 1800);
      }).catch(function () {
        if (live) live.textContent = "Email address: " + email;
      });
    });
  }
})();
