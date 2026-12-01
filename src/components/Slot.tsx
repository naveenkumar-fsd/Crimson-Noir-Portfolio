import { SHOW_MARKERS } from "../lib/links";

/**
 * Marks content that still has to be supplied by the site owner.
 * Visible only in `npm run dev`; in the production build it renders nothing, so visitors never see it.
 */
export default function Slot({ children }: { children: string }) {
  if (!SHOW_MARKERS) return null;
  return (
    <p className="border border-dashed border-crimson/60 px-3 py-2 font-mono text-xs text-crimson-hi">
      ADD · {children}
    </p>
  );
}
