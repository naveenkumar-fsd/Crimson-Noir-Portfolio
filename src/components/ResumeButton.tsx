import { Download, FileX2 } from "lucide-react";
import { portfolio } from "../data/portfolio";
import { useResumeStatus } from "../hooks/useResumeStatus";

interface ResumeButtonProps {
  className?: string;
  label?: string;
  variant?: "line" | "solid";
}

/**
 * Downloads the PDF at portfolio.resumeUrl.
 * If the file has not been added to public/ yet, it says so instead of offering a broken download.
 */
export default function ResumeButton({ className = "", label = "Resume", variant = "line" }: ResumeButtonProps) {
  const status = useResumeStatus(portfolio.resumeUrl);
  const cls = `btn btn-sm ${variant === "solid" ? "btn-solid" : "btn-line"} ${className}`;

  if (status === "missing") {
    return (
      <button
        type="button"
        aria-disabled="true"
        title="resume.pdf was not found. Add your PDF to the public/ folder (see README.md)."
        className={`${cls} cursor-not-allowed`}
      >
        <FileX2 aria-hidden="true" />
        Resume unavailable
        <span className="sr-only"> (no PDF has been added to this site yet)</span>
      </button>
    );
  }

  return (
    <a href={portfolio.resumeUrl} download={portfolio.resumeFileName} className={cls} data-cursor="DOWNLOAD">
      <Download aria-hidden="true" />
      {label}
    </a>
  );
}
