export type IntroMode = "full" | "short" | "reduced" | "none";

const K_SESSION = "nk-intro-seen";
const K_VISITED = "nk-visited";

/**
 * First visit → full 10s intro.  Same session / reload → skipped.  Returning visitor (new session) → short cut (~4.5s).
 * Reduced-motion → skipped on load (a gentle fade version is available through Replay).
 * QA override:  ?intro=full | short | reduced | none
 */
export function pickIntroMode(): IntroMode {
  const forced = new URLSearchParams(window.location.search).get("intro");
  if (forced === "full" || forced === "short" || forced === "reduced" || forced === "none") return forced;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "none";
  try {
    if (sessionStorage.getItem(K_SESSION)) return "none";
    if (localStorage.getItem(K_VISITED)) return "short";
  } catch {
    /* storage blocked: fall through to the full intro */
  }
  return "full";
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(K_SESSION, "1");
    localStorage.setItem(K_VISITED, "1");
  } catch {
    /* ignore */
  }
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
