import {
  Atom,
  Box,
  Coffee,
  Database,
  GitBranch,
  Leaf,
  Waypoints,
  Wind,
  Code2,
  Palette,
  LayoutGrid,
  Send,
  Activity,
  Table,
  Puzzle,
  Users,
  RefreshCw,
  BookOpen,
  Clock,
  Brain,
} from "lucide-react";

import type { SkillIconName } from "../../types/portfolio";

/** Neutral line icons for the skills cylinder. */
export default function SkillIcon({
  name,
  className = "h-10 w-10",
}: {
  name: SkillIconName;
  className?: string;
}) {
  const p = {
    className,
    strokeWidth: 1.3,
    "aria-hidden": true,
  } as const;

  switch (name) {
    case "react":
      return <Atom {...p} />;

    case "java":
      return <Coffee {...p} />;

    case "spring":
      return <Leaf {...p} />;

    case "database":
      return <Database {...p} />;

    case "api":
      return <Waypoints {...p} />;

    case "tailwind":
      return <Wind {...p} />;

    case "git":
      return <GitBranch {...p} />;

    case "three":
      return <Box {...p} />;

    case "html":
      return <Code2 {...p} />;

    case "css":
      return <Palette {...p} />;

    case "bootstrap":
      return <LayoutGrid {...p} />;

    case "docker":
      return <Box {...p} />;

    case "postman":
      return <Send {...p} />;

    case "gsap":
      return <Activity {...p} />;

    case "sql":
      return <Table {...p} />;

    case "problem-solving":
      return <Puzzle {...p} />;

    case "teamwork":
      return <Users {...p} />;

    case "adaptability":
      return <RefreshCw {...p} />;

    case "learning":
      return <BookOpen {...p} />;

    case "time-management":
      return <Clock {...p} />;

    case "analytical":
      return <Brain {...p} />;

    case "typescript":
    case "javascript":
      return (
        <span
          aria-hidden="true"
          className={`${className} grid place-items-center border border-current font-mono text-sm font-medium`}
        >
          {name === "typescript" ? "TS" : "JS"}
        </span>
      );
  }
}