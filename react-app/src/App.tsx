import { useCallback, useEffect, useState } from "react";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import About from "./components/About";
import Experience from "./components/Experience";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Education from "./components/Education";
import Contact from "./components/Contact";
import ScrollProgress from "./components/ScrollProgress";
import type { Theme } from "./components/ThemeToggle";

function storedTheme(): string | null {
  try {
    return localStorage.getItem("theme");
  } catch {
    return null;
  }
}

function initialTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  const applyTheme = useCallback((next: Theme) => {
    document.documentElement.setAttribute("data-theme", next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#07110f" : "#e4ece7");
    setTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* keep the visual choice even if storage is blocked */
    }
    applyTheme(next);
  }, [theme, applyTheme]);

  /* Follow the OS scheme until the visitor picks a theme (as the original did). */
  useEffect(() => {
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => {
      if (!storedTheme()) applyTheme(event.matches ? "dark" : "light");
    };
    if (scheme.addEventListener) scheme.addEventListener("change", onChange);
    return () => {
      if (scheme.removeEventListener) scheme.removeEventListener("change", onChange);
    };
  }, [applyTheme]);

  return (
    <>
      <ScrollProgress />
      <a className="skip" href="#hero-title">
        Skip to content
      </a>
      <Nav theme={theme} onToggleTheme={toggleTheme} />
      <main id="top">
        <Hero />
        <div className="wrap">
          <Stats />
          <About />
          <Experience />
          <Skills />
          <Projects />
          <Education />
        </div>
        <Contact />
      </main>
    </>
  );
}
