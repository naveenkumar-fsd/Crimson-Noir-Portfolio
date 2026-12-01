# NAVEEN — Crimson Noir portfolio

Cinematic developer portfolio. **React 19 + TypeScript + Vite 7 + Tailwind CSS v4**, animated with **GSAP (+ ScrollTrigger)** and **Motion**, with a lazy-loaded **React Three Fiber** hero. Vercel-compatible (static build, no server).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173  (dev mode shows dashed "ADD ·" markers where content is missing)
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
npm run lint
```

QA shortcut: `?intro=full | short | reduced | none` forces an intro mode (e.g. `http://localhost:5173/?intro=none`).

## Where things live

| Path | What |
|---|---|
| `src/data/portfolio.ts` | **All content.** Empty `""` / `[]` fields are hidden on the live site. |
| `src/types/portfolio.ts` | Shapes for that content |
| `src/components/brand/NKMark.tsx` | Custom NK monogram (SVG): metallic, flat and favicon variants |
| `src/components/intro/` | 10-second cinematic intro (GSAP timeline, SVG/CSS), skip / replay / sound |
| `src/lib/audio.ts` | Audio engine: muted by default, fades, no overlap, stops on skip |
| `src/sections/` | Hero (3D workspace), About, Skills (3D cylinder), Projects, Journey, Contact |
| `src/sections/projects/ProjectEnv.tsx` | Four project environments (lightweight SVG) |
| `public/audio/intro-*.mp3` | Six **original, synthesised** intro sounds (`tools/generate-intro-audio.py` regenerates them) |
| `public/favicon.svg` | NK favicon |

## Design system

Noir `#090909` · Crimson `#D10A2C` · Bone `#F2EEE8` · Graphite `#292929` · Muted `#A3A3A3` · Deep `#850019`.
Barlow Condensed (display), Inter (body), IBM Plex Mono (labels) — self-hosted via `@fontsource`, no third-party requests.
Tokens are in `@theme` at the top of `src/index.css`.

## Behaviour notes

- **Intro:** first visit = full ~10 s; same session / reload = skipped; returning visitor = ~4.5 s cut; reduced-motion = skipped. Skip and Replay are always available. It never blocks the site.
- **Sound:** muted by default; only starts after you press *Sound on*. Skip stops everything.
- **Performance:** one WebGL canvas (Hero, desktop only, paused off-screen, lazy chunk). Phones and reduced-motion get an SVG hero. Skills cylinder is CSS 3D; project/journey/contact visuals are SVG.
- **Honesty rules:** no invented metrics, links, dates or features. Counters on About are computed from the data arrays. The Contact section has no fake form: it uses `mailto:` + copy-email.

## Still needed from you (nothing below is invented — each is hidden or shown as "not set" until you add it)

1. `email`, `socialLinks.github`, `socialLinks.linkedin` in `src/data/portfolio.ts`
2. For each project: `description`, `technologies`, `features`, `contribution`, `githubUrl`, `liveUrl`; then delete `confirm: true`
3. Portrait → `public/assets/about/portrait.jpg` (the About photo slot swaps automatically)
4. Resume → `public/resume.pdf`
5. Optional: internship details / dates (`period`) in `journey`, an `og:image` in `index.html`
6. Optional: a real GLB of the CHRONOS watch to replace its SVG environment

## Deploy (Vercel)

Framework preset **Vite**, build `npm run build`, output `dist`. Not deployed by this project; do it when you are ready.

See `CRIMSON_NOIR_PROGRESS.md` for the build log and test report.
