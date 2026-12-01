import { useCallback, useEffect, useState } from "react";
import Cursor from "./components/Cursor";
import SectionWipes from "./components/SectionWipes";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Intro from "./components/intro/Intro";
import { IntroContext } from "./components/intro/IntroContext";
import { markIntroSeen, pickIntroMode, prefersReducedMotion } from "./lib/introMode";
import type { IntroMode } from "./lib/introMode";
import { sound } from "./lib/audio";
import Hero from "./sections/Hero";
import About from "./sections/About";
import Skills from "./sections/Skills";
import Projects from "./sections/Projects";
import Journey from "./sections/Journey";
import Contact from "./sections/Contact";

/**
 * Page order lives here. Intro overlay → Hero → About → Skills → Projects → Journey → Contact.
 */
export default function App() {
  const [mode, setMode] = useState<IntroMode>(pickIntroMode);
  const [playing, setPlaying] = useState(mode !== "none");
  const [ready, setReady] = useState(mode === "none");
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (mode !== "none") markIntroSeen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const replay = useCallback(() => {
    sound.stopAll();
    window.scrollTo({ top: 0, behavior: "auto" });
    setMode(prefersReducedMotion() ? "reduced" : "full");
    setReady(false);
    setPlaying(true);
    setRun((n) => n + 1);
  }, []);

  return (
    <IntroContext.Provider value={{ playing, ready, replay }}>
      {playing && mode !== "none" && <Intro key={run} mode={mode} onReveal={() => setReady(true)} onDone={() => setPlaying(false)} />}
      <div inert={playing}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-crimson focus:px-5 focus:py-2.5 focus:text-bone"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main">
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Journey />
          <Contact />
        </main>
        <Footer />
      </div>
      <SectionWipes />
      <Cursor />
    </IntroContext.Provider>
  );
}
