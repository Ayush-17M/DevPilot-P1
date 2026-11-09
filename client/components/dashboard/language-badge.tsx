import { Badge } from "@/components/ui/badge";

const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: "secondary",
  TypeScript: "default",
  Python: "outline",
  Java: "secondary",
  Go: "outline",
  Rust: "destructive",
  CSharp: "secondary",
  CSS: "outline",
  HTML: "secondary",
  Shell: "outline",
  SQL: "default",
};

type LanguageBadgeProps = {
  language?: string | null;
  className?: string;
};

export function LanguageBadge({ language, className }: LanguageBadgeProps) {
  const label = language?.trim() || "Unknown";
  const variant = LANGUAGE_COLORS[label] ?? "outline";

  return (
    <Badge variant={variant as "default" | "secondary" | "destructive" | "outline"} className={className}>
      {label}
    </Badge>
  );
}
