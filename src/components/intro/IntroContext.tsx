import { createContext, useContext } from "react";

export interface IntroApi {
  /** true while the cinematic overlay is covering the page */
  playing: boolean;
  /** true once the Hero may start its own entrance (slightly before the overlay is gone) */
  ready: boolean;
  replay: () => void;
}

export const IntroContext = createContext<IntroApi>({ playing: false, ready: true, replay: () => undefined });
export const useIntro = () => useContext(IntroContext);
