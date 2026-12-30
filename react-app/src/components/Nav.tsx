import { useCallback, useEffect, useRef, useState } from "react";
import { navLinks } from "../data";
import ThemeToggle, { type Theme } from "./ThemeToggle";

interface NavProps {
  theme: Theme;
  onToggleTheme: () => void;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function focusTarget(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const heading = target.querySelector<HTMLElement>("h1, h2") ?? target;
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
}

export default function Nav({ theme, onToggleTheme }: NavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const setMenu = useCallback((open: boolean) => {
    setMenuOpen(open);
    document.body.classList.toggle("menu-open", open);
  }, []);

  const scrollToId = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
    if (window.history.pushState) window.history.pushState(null, "", "#" + id);
    focusTarget(id);
    setCurrent(id);
  }, []);

  /* Scroll-spy, mirroring the original: a section is current once its top
     passes a line 140px from the viewport top. */
  useEffect(() => {
    const sections = navLinks
      .map((link) => document.getElementById(link.id))
      .filter((el): el is HTMLElement => Boolean(el));
    let ticking = false;
    const updateCurrent = () => {
      if (window.scrollY < 48) {
        setCurrent("");
        return;
      }
      let active = "";
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= 140) active = section.id;
      });
      setCurrent(active);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateCurrent();
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    updateCurrent();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false);
        toggleRef.current?.focus();
      }
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (navRef.current?.contains(target) || toggleRef.current?.contains(target)) return;
      setMenu(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [menuOpen, setMenu]);

  return (
    <header className="bar">
      <div className="wrap bar-in">
        <a
          className="brand"
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            setMenu(false);
            const top = document.getElementById("top");
            if (top) {
              top.scrollIntoView({
                behavior: prefersReducedMotion() ? "auto" : "smooth",
                block: "start",
              });
            }
            if (window.history.pushState)
              window.history.pushState(null, "", window.location.pathname + window.location.search);
            focusTarget("top");
            setCurrent("");
          }}
        >
          Vamsi Goriparthi
        </a>
        <button
          ref={toggleRef}
          className="nav-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => {
            const open = !menuOpen;
            setMenu(open);
            if (open) {
              requestAnimationFrame(() => {
                navRef.current?.querySelector("a")?.focus();
              });
            }
          }}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
        </button>
        <nav id="site-nav" ref={navRef} className={menuOpen ? "is-open" : undefined} aria-label="Primary">
          <ul className="nav-list">
            {navLinks.map((link) => (
              <li key={link.id}>
                <a
                  href={"#" + link.id}
                  aria-current={current === link.id ? "true" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    setMenu(false);
                    scrollToId(link.id);
                  }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}
