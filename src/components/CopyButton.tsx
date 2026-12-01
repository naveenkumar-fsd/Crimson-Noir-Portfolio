import { Check, Copy, TriangleAlert } from "lucide-react";
import { useCopyToClipboard } from "../hooks/useCopyToClipboard";

interface CopyButtonProps {
  text: string;
  label: string;
  className?: string;
}

/** Copies `text` and reports the real outcome (copied or failed) to both sighted and screen-reader users. */
export default function CopyButton({ text, label, className = "" }: CopyButtonProps) {
  const { status, copy } = useCopyToClipboard();
  const Icon = status === "copied" ? Check : status === "failed" ? TriangleAlert : Copy;
  const visible = status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : label;
  const announcement =
    status === "copied" ? "Copied to clipboard." : status === "failed" ? "Could not copy automatically. Please select the text and copy it manually." : "";

  return (
    <>
      <button type="button" onClick={() => copy(text)} className={`btn btn-line btn-sm ${className}`} data-cursor="COPY">
        <Icon aria-hidden="true" />
        {visible}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
