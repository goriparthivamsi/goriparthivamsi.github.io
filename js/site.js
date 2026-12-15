/* Theme, mobile menu, in-page navigation, failover panel, and copy-email. */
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
    if (meta) meta.setAttribute("content", dark ? "#17453d" : "#bfd8cb");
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

  /* Failover panel: primary -> fault -> standby, then back. CSS draws each state. */
  var panel = document.querySelector("[data-failover]");
  if (panel) {
    var failBtn = panel.querySelector("[data-failover-button]");
    var failStatus = panel.querySelector("[data-failover-status]");
    var setPanel = function (state, message) {
      panel.setAttribute("data-state", state);
      failStatus.textContent = message;
    };
    failBtn.addEventListener("click", function () {
      var state = panel.getAttribute("data-state");
      if (state === "fault") return;
      if (state === "standby") {
        setPanel("primary", "The primary region is back and serving traffic.");
        failBtn.textContent = "Take the primary region offline";
        return;
      }
      setPanel("fault", "The primary region is offline. Switching routes.");
      failBtn.setAttribute("aria-disabled", "true");
      window.setTimeout(function () {
        setPanel("standby", "The standby region is serving traffic. No data lost.");
        failBtn.textContent = "Restore the primary region";
        failBtn.removeAttribute("aria-disabled");
      }, 1300);
    });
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
