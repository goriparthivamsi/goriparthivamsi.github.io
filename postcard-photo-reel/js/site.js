(function () {
  document.documentElement.classList.add("js");
  var STORAGE = "postcard-theme";
  var root = document.documentElement;
  var stored = "system";
  try {
    stored = localStorage.getItem(STORAGE) || "system";
  } catch (e) {
    stored = "system";
  }
  if (stored !== "postmark" && stored !== "night" && stored !== "system") stored = "system";
  root.setAttribute("data-theme", stored);

  function effectiveDark() {
    var theme = root.getAttribute("data-theme");
    if (theme === "night") return true;
    if (theme === "postmark") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function syncShots() {
    var dark = effectiveDark();
    var theme = root.getAttribute("data-theme") || "system";
    document.querySelectorAll("picture[data-shot]").forEach(function (pic) {
      var light = pic.getAttribute("data-light");
      var darkSrc = pic.getAttribute("data-dark") || light;
      var source = pic.querySelector("source");
      var img = pic.querySelector("img");
      if (!light || !img) return;
      if (theme === "system") {
        if (source) {
          source.setAttribute("media", "(prefers-color-scheme: dark)");
          source.setAttribute("srcset", darkSrc);
        }
        img.setAttribute("src", light);
      } else {
        var next = dark ? darkSrc : light;
        if (source) {
          source.removeAttribute("media");
          source.setAttribute("srcset", next);
        }
        img.setAttribute("src", next);
      }
    });
    var video = document.querySelector("[data-journey]");
    if (video) {
      var lightPoster = video.getAttribute("data-light-poster");
      var darkPoster = video.getAttribute("data-dark-poster") || lightPoster;
      if (lightPoster) video.setAttribute("poster", dark ? darkPoster : lightPoster);
    }
  }

  function applyTheme(next) {
    stored = next;
    root.classList.add("theme-shift");
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem(STORAGE, next);
    } catch (e) {}
    document.querySelectorAll("[data-look]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-look") === next ? "true" : "false");
    });
    syncShots();
    window.setTimeout(function () {
      root.classList.remove("theme-shift");
    }, 220);
  }

  document.querySelectorAll("[data-look]").forEach(function (btn) {
    btn.setAttribute("aria-pressed", btn.getAttribute("data-look") === stored ? "true" : "false");
    btn.addEventListener("click", function () {
      applyTheme(btn.getAttribute("data-look"));
    });
  });

  syncShots();
  var scheme = window.matchMedia("(prefers-color-scheme: dark)");
  if (scheme.addEventListener) {
    scheme.addEventListener("change", function () {
      if ((root.getAttribute("data-theme") || "system") === "system") syncShots();
    });
  }

  var burger = document.querySelector(".burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll("#site-nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        document.body.classList.remove("menu-open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stage = document.querySelector(".hero-stage");
  if (stage) {
    requestAnimationFrame(function () {
      stage.classList.add("is-ready");
    });
  }

  var reveals = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  }

  var video = document.querySelector("[data-journey]");
  if (video) {
    video.muted = true;
    video.playsInline = true;
    if (reduce) {
      video.removeAttribute("autoplay");
      video.pause();
    } else if ("IntersectionObserver" in window) {
      var vio = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var play = video.play();
              if (play && play.catch) play.catch(function () {});
            } else {
              video.pause();
            }
          });
        },
        { threshold: 0.35 }
      );
      vio.observe(video);
    }
  }
})();
