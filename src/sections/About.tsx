import { useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { portfolio } from "../data/portfolio";
import { gsap, useGSAP } from "../lib/gsap";
import { setupReveals } from "../lib/animate";
import SectionLabel from "../components/SectionLabel";
import CountUp from "../components/CountUp";

const { about } = portfolio;

/** Portrait inside an iris frame. */
function Portrait() {
  const [missing, setMissing] = useState(false);

  return (
    <div className="about-portrait absolute inset-x-[4%] top-1/2 aspect-square -translate-y-1/2 overflow-hidden rounded-full border border-mute/30 bg-coal">
      {missing ? (
        <div
          role="img"
          aria-label="Portrait placeholder"
          className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_35%,#2a2a2a,#0e0e0e_70%)]"
        >
          <svg
            viewBox="0 0 200 200"
            className="w-3/5 text-graphite"
            fill="currentColor"
            aria-hidden="true"
          >
            <circle cx="100" cy="74" r="38" />
            <path d="M24 200c4-48 36-72 76-72s72 24 76 72z" />
          </svg>

          <p className="label absolute bottom-[14%] px-6 text-center !text-[0.62rem]">
            <b>PHOTO SLOT</b> · public/assets/about/portrait.jpg
          </p>
        </div>
      ) : (
        <img
          src={about.portrait.src}
          alt={about.portrait.alt}
          loading="lazy"
          decoding="async"
          onError={() => setMissing(true)}
          className="h-full w-full object-cover grayscale contrast-[1.15]"
        />
      )}

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,transparent_55%,rgb(9_9_9/0.75))]" />
    </div>
  );
}

export default function About() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      setupReveals(el, !!reduced);

      if (reduced) return;

      // Iris reveal of the portrait
      const iris = {
        trigger: el.querySelector(".about-visual"),
        start: "top 80%",
        once: true,
      };

      gsap.from(".about-portrait", {
        clipPath: "circle(0% at 50% 50%)",
        duration: 1.8,
        ease: "power3.inOut",
        delay: 0.25,
        scrollTrigger: iris,
      });

      gsap.from(".about-portrait > *", {
        scale: 1.35,
        duration: 2.2,
        ease: "power3.out",
        delay: 0.25,
        scrollTrigger: iris,
      });

      // Photo push-in animation
      gsap.from(".about-portrait img, .about-portrait [role=img]", {
        scale: 1.22,
        duration: 2.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el.querySelector(".about-visual"),
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".about-panel", {
        scaleY: 0,
        transformOrigin: "bottom",
        duration: 1.3,
        ease: "power4.inOut",
        scrollTrigger: {
          trigger: el.querySelector(".about-visual"),
          start: "top 85%",
          once: true,
        },
      });

      // Subtle parallax
      gsap.to(".about-panel", {
        yPercent: -8,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: root, dependencies: [reduced] },
  );

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="section noise overflow-hidden bg-noir"
    >
      <div className="container-x grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">

        {/* VISUAL */}
        <div className="about-visual relative mx-auto aspect-[4/5] w-full max-w-[460px]">

          <div
            className="about-panel absolute bottom-0 left-0 top-[6%] w-[46%] bg-crimson"
            aria-hidden="true"
          />

          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 100 125"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="55"
              cy="62"
              r="46"
              stroke="#a3a3a3"
              strokeOpacity=".35"
              strokeWidth=".35"
              strokeDasharray="1 2.2"
            />

            <circle
              cx="55"
              cy="62"
              r="49.5"
              stroke="#d10a2c"
              strokeWidth=".4"
              strokeDasharray="22 140"
              className="spin-slow"
            />
          </svg>

          <div className="absolute inset-y-0 right-0 w-[90%]">
            <div className="relative h-full w-full">
              <Portrait />
            </div>
          </div>

          <p className="label absolute -bottom-7 left-0">
            <b>FIG.01</b> · NAVEENKUMAR M · {portfolio.location}
          </p>
        </div>

        {/* CONTENT */}
        <div>

          <SectionLabel index="01" className="mb-6">
            ABOUT
          </SectionLabel>

          <h2
            id="about-title"
            data-lines
            className="display text-[clamp(2.3rem,5.9vw,5.2rem)]"
            aria-label={about.heading.join(" ")}
          >
            {about.heading.map((l, i) => (
              <span key={l} className="line" aria-hidden="true">
                <span
                  className={`line-in ${
                    i === about.heading.length - 1
                      ? "text-crimson-hi"
                      : ""
                  }`}
                >
                  {l}
                </span>
              </span>
            ))}
          </h2>

          {/* INTRODUCTION */}
          <div className="mt-8 max-w-xl space-y-4 text-lg text-bone/85">
            {about.paragraphs.map((p, i) => (
              <p key={p} data-reveal={i * 0.08}>
                {p}
              </p>
            ))}
          </div>

          {/* PERSONAL FACTS */}
          <dl
            className="mt-10 grid max-w-xl gap-x-8 gap-y-5 border-t border-graphite pt-8 sm:grid-cols-2"
            data-reveal
          >
            {about.facts.map((f) => (
              <div key={f.label}>
                <dt className="label">{f.label}</dt>
                <dd className="mt-1 text-bone">{f.value}</dd>
              </div>
            ))}
          </dl>

          {/* ANIMATED PORTFOLIO STATISTICS */}
          <ul
            className="mt-10 grid max-w-xl grid-cols-2 gap-x-8 gap-y-8"
            data-reveal
            aria-label="Portfolio statistics"
          >

            {/* 01 - Projects */}
            <li>
              <p className="display text-5xl text-crimson-hi sm:text-6xl">
                <CountUp to={portfolio.projects.length} />
              </p>

              <p className="label mt-1">
                Projects Featured
              </p>
            </li>

            {/* 02 - Technologies */}
            <li>
              <p className="display text-5xl text-crimson-hi sm:text-6xl">
                <CountUp to={portfolio.skills.length} />
              </p>

              <p className="label mt-1">
                Technologies Listed
              </p>
            </li>

            {/* 03 - Internship */} 
            <li>
              <p className="display text-5xl text-crimson-hi sm:text-6xl">
                <CountUp to={2} />
              </p>

              <p className="label mt-1">
                Teams Joined
              </p>
            </li>

            {/* 04 - Education */}
            <li>
              <p className="display text-5xl text-crimson-hi sm:text-6xl">
                8.91
              </p>

              <p className="label mt-1">
                Education CGPA
              </p>
            </li>

          </ul>
        </div>
      </div>
    </section>
  );
}