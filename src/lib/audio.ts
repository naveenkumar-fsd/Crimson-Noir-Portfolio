import { useSyncExternalStore } from "react";

/**
 * Intro sound engine.
 *  - Default state is MUTED. Nothing plays until the visitor turns sound on (a user gesture).
 *  - Six separate cue files in /public/audio, scheduled by the intro timeline.
 *  - stopAll() halts everything immediately (skip / replay), so cues can never overlap.
 */
export type Cue = "iris" | "dive" | "energy" | "reverse" | "logo" | "name";

export const CUES: Record<Cue, { src: string; volume: number; duration: number }> = {
  iris: { src: "/audio/intro-iris.mp3", volume: 0.6, duration: 1 },
  dive: { src: "/audio/intro-dive.mp3", volume: 0.7, duration: 2 },
  energy: { src: "/audio/intro-energy.mp3", volume: 0.65, duration: 3 },
  reverse: { src: "/audio/intro-reverse.mp3", volume: 0.65, duration: 1 },
  logo: { src: "/audio/intro-logo-impact.mp3", volume: 0.75, duration: 1.3 },
  name: { src: "/audio/intro-name-reveal.mp3", volume: 0.8, duration: 2 },
};

let enabled = false;
const listeners = new Set<() => void>();
const elements = new Map<Cue, HTMLAudioElement>();
/** cues that really are playing (so the iOS "unlock" never pauses a live cue) */
const live = new Set<Cue>();

const emit = () => listeners.forEach((l) => l());

function get(cue: Cue): HTMLAudioElement {
  let el = elements.get(cue);
  if (!el) {
    el = new Audio(CUES[cue].src);
    el.preload = "auto";
    el.volume = CUES[cue].volume;
    elements.set(cue, el);
  }
  return el;
}

export const sound = {
  isEnabled: () => enabled,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  /** Must be called from a click/tap handler so mobile browsers allow later playback. */
  setEnabled(next: boolean) {
    enabled = next;
    if (next) {
      // "Unlock" every element inside the gesture (iOS/Safari), then reset it silently.
      (Object.keys(CUES) as Cue[]).forEach((cue) => {
        const el = get(cue);
        el.muted = true;
        el.play()
          .then(() => {
            el.muted = false;
            if (live.has(cue)) return;
            el.pause();
            el.currentTime = 0;
          })
          .catch(() => {
            el.muted = false;
          });
      });
    } else {
      sound.stopAll();
    }
    emit();
  },
  play(cue: Cue, offset = 0) {
    if (!enabled) return;
    const el = get(cue);
    live.add(cue);
    el.muted = false;
    el.currentTime = Math.max(0, offset);
    void el.play().catch(() => undefined);
  },
  stopAll() {
    live.clear();
    elements.forEach((el) => {
      el.pause();
      el.currentTime = 0;
    });
  },
};

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(sound.subscribe, sound.isEnabled, () => false);
}
