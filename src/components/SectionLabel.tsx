interface Props {
  children: string;
  index?: string;
  className?: string;
}

/** Monospace section tag, e.g. "// ABOUT". */
export default function SectionLabel({ children, index, className = "" }: Props) {
  return (
    <p className={`label ${className}`}>
      <b>//</b> {index ? `${index} — ` : ""}
      {children}
    </p>
  );
}
