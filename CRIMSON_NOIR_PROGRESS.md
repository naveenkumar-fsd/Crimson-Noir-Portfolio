# CRIMSON NOIR — progress & test report

## v2.0 refinement (this round)
Refinement of the delivered v1; nothing rebuilt. Original ZIP untouched (`_backup/original-my-portfolio.zip`).

### Visual changes
- **Intro ("Crimson Engineering World")**: deterministic pseudo-3D canvas world (`src/components/intro/introScene.ts`) driven by the GSAP master clock. Circuit-board landscape now has chip silkscreen labels, brighter traces, via rings and travelling data pulses; server canyon; developer ecosystem (terminals, code, keycaps); crimson core now fully legible (crimson edges, light slits, floor shock-rings); reverse zoom with motion blur; NK reveal; NAVEEN wordmark with brushed-chrome letters, light sweep and crimson drop. Timeline unchanged (~10.1 s). Skip / Replay / sound (muted by default) / reduced-motion / lite mobile / returning-visitor skip all kept. QA hooks: `?intro=full|short|reduced|none`, `?introSeek=<seconds>`.
- **Hero**: scale reductions kept; thinner orbit rings and halo, extra crimson rim light, laptop screen shows live code with diff gutter, minimap, status bar and moving hot-reload pulse; HUD panels moved to the right so they do not collide with the wordmark; System Status panel preserved.
- **About**: portrait slot/path unchanged (`public/assets/about/portrait.jpg`); added slow push-in reveal.
- **Skills**: 3D cylinder preserved (already reduced in v1).
- **Projects**: camera push-in/drift on the selected scene, staggered tech chips, vertical stage label fixed; Solar gets sun rays and a distant solar farm; WorkflowPro nodes are labelled request → review → validate → approve → approved/rejected. CHRONOS is still the SVG watch (no GLB supplied) and stays replaceable.
- **Journey**: new perspective SVG road (`src/sections/journey/JourneyPath.tsx`) with a platform per milestone, light beams on reached milestones, moon, skyline, scroll-scrubbed traveller orb and camera push; progress counter linked to the timeline.
- **Contact**: portal rebuilt with 14 armoured plates, crimson lip, radar sweep and ping rings, pointer tilt; panel unchanged and readable.
- **Global**: crimson section-entry wipes (`src/components/SectionWipes.tsx` + CSS), reduced-motion respected.

### Dependencies
None added or changed in v2.

### Known limitations
- Intro audio is **unverified by ear** (no speakers in the test box); load paths, mute default, toggle and stop-on-skip were verified. Timing of cues is unchanged from v1.
- Tested in Chromium with software GL only. Real-GPU frame rate, Safari, Firefox and real phones not tested.
- Intro is a 2D-canvas pseudo-3D engine, not WebGL. Project environments are SVG concepts, not screenshots.
- Journey road, Contact portal and project scenes are SVG/CSS, not Three.js.

### v2 test results (executed)
- `tsc -b` OK; `eslint .` 0 errors, 1 react-refresh warning (JourneyPath exports `driveJourney`); `vite build` OK.
- Playwright (Chromium) suite, 29 of 31 passed on first run: intro play/skip/replay/self-finish, sound default-off + toggle, all nav links + scroll-spy, project tabs + arrow keys, no fake links/forms, journey counter max 04, no overflow at 375/768/1024/1440, session reload skips intro, mobile lite intro, mobile menu, reduced motion, no console errors, no failed requests.
- The 2 failures were test-script issues, re-checked by hand: mobile menu closes on Esc (needed a longer wait for the exit animation) and reduced-motion Journey shows "04 / 04".

---
# v1 notes (kept for history)

**Status: all 8 phases complete. Content slots that need the owner are listed below.**

## Phases
1. Audit + foundation — DONE. Original ZIP kept at `_backup/original-my-portfolio.zip` (read-only). Architecture preserved (React + TS + Vite + Tailwind v4). All sample content (Alex Morgan etc.) removed.
2. Brand, nav, cursor — DONE. NK SVG (metallic / flat / favicon), morphing mobile menu, scroll-spy, split-underline hover, crosshair cursor with labels (desktop + fine pointer only).
3. Intro + Hero — DONE. ~10 s GSAP intro (iris, dive, energy core, reverse zoom, NK reveal, NAVEEN reveal), original synthesised SFX, skip/replay/sound, 3D workspace hero (lazy R3F) with SVG fallback.
4. About + Skills — DONE. Iris portrait reveal + photo slot; CSS-3D cylinder (auto-focus, drag/swipe, arrows, keyboard).
5. Projects — DONE. Focus-frame stage with four SVG environments, tablist rail, detail panel, hidden-when-empty fields.
6. Journey + Contact — DONE. Scroll-drawn crimson path + needle dial; portal rings + terminal contact panel (mailto + copy, no fake form).
7. Responsive / perf / a11y — DONE (see below).
8. QA — DONE (see below).

## Dependencies added to the original
`gsap`, `@gsap/react`, `three`, `@react-three/fiber`, `@types/three`, `@fontsource/{barlow-condensed,inter,ibm-plex-mono}`. (Not installed: Drei, Lenis — not needed.)

## Test report (all executed, Playwright + Chromium, software GL)
- `npm ci` from scratch → OK. `tsc -b` → OK. `eslint .` → 0 problems. `vite build` → OK.
- Bundle: main JS 187 KB gzip; Hero 3D chunk 253 KB gzip (lazy, desktop only); 6 audio files ≈ 170 KB total.
- Horizontal overflow: none at 375 / 768 / 1024 / 1440 px.
- Console: no errors. Warnings only from software-GL (ReadPixels stall) and a three.js internal `THREE.Clock` deprecation notice.
- 28 interaction checks passed: intro plays through and hands over; Skip; Replay; sound muted by default and toggles; reload skips intro; all 5 nav links scroll + scroll-spy; project tab arrow keys + next button; no fake project links; skills next button + keyboard; no fake contact form / invented links; mobile menu opens as dialog, Esc closes, link navigates; reduced-motion shows hero and all journey milestones with no errors.
- Visual review of every section at 4 widths; defects found and fixed: Hero left padding, `.brackets`/`.button` CSS layer conflicts, Journey heading clip, Contact portal scale, About portrait shape, mobile stage-label overlap.

## NOT tested / caveats (honest list)
- Real audio output (no speakers in the test box): files exist, load paths and controls work, but the mix/loudness has not been heard. Please listen once and tweak volumes in `src/lib/audio.ts`.
- Real-GPU frame rate, real phones, Safari/Firefox. Tested Chromium only.
- The GTA reference video was used only as pacing inspiration; no frames, audio or branding were used. The intro is built from SVG/CSS/GSAP, not a rendered video (the video slot approach is not used).
- Project "environments" are SVG visual concepts (labelled "visual concept, not a screenshot"). CHRONOS uses an SVG watch because no GLB was supplied.
- Design-mock figures that could not be verified were NOT used: "12+ projects", "90% proficiency", "TechNoVision Jan–Mar 2025", the placeholder email/handles. The mock says B.E. *Computer Science*; your saved profile says *Agriculture Engineering* (KIT Coimbatore) — the site uses the latter. Please confirm.

## Still needed from the owner
See README → "Still needed from you".

## Next task if resuming
Fill `src/data/portfolio.ts` (email, links, project details), add `public/resume.pdf` and `public/assets/about/portrait.jpg`, listen to the intro audio, then deploy to Vercel when ready.
