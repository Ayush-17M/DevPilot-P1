import type { SVGProps } from "react";
import type { IconType } from "react-icons";
import {
  SiClojure,
  SiCss,
  SiDocker,
  SiElixir,
  SiGo,
  SiJavascript,
  SiPython,
  SiRust,
  SiTypescript,
} from "react-icons/si";
import { Code2 } from "lucide-react";

import { cn } from "@/lib/utils";

type LanguageConfig = {
  Icon: IconType;
  bg: string;
  iconClass: string;
};

export const LANGUAGE_MAP: Record<string, LanguageConfig> = {
  JavaScript: {
    Icon: SiJavascript,
    bg: "bg-[#F7DF1E]",
    iconClass: "text-[#323330]",
  },
  TypeScript: {
    Icon: SiTypescript,
    bg: "bg-[#3178C6]",
    iconClass: "text-white",
  },
  Python: {
    Icon: SiPython,
    bg: "bg-[#3776AB]",
    iconClass: "text-white",
  },
  Java: {
    Icon: Code2,
    bg: "bg-[#ED8B00]",
    iconClass: "text-white",
  },
  Go: {
    Icon: SiGo,
    bg: "bg-[#00ADD8]",
    iconClass: "text-white",
  },
  Rust: {
    Icon: SiRust,
    bg: "bg-[#CE422B]",
    iconClass: "text-white",
  },
  CSS: {
    Icon: SiCss,
    bg: "bg-[#1572B6]",
    iconClass: "text-white",
  },
  Docker: {
    Icon: SiDocker,
    bg: "bg-[#2496ED]",
    iconClass: "text-white",
  },
  Elixir: {
    Icon: SiElixir,
    bg: "bg-[#6E4A7E]",
    iconClass: "text-white",
  },
  Clojure: {
    Icon: SiClojure,
    bg: "bg-[#5881D8]",
    iconClass: "text-white",
  },
};

type LanguageIconProps = SVGProps<SVGSVGElement> & {
  language?: string;
};

export function LanguageIcon({
  language = "JavaScript",
  className,
  ...props
}: LanguageIconProps) {
  const config = LANGUAGE_MAP[language] ?? LANGUAGE_MAP.JavaScript;
  const Icon = config.Icon;

  return <Icon className={cn("size-5", config.iconClass, className)} {...props} />;
}