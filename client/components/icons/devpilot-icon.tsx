import type { SVGProps } from "react";

import { cn } from "@/lib/utils";

type DevPilotIconProps = SVGProps<SVGSVGElement> & {
  variant?: "color" | "mono";
};

export function DevPilotIcon({
  className,
  variant = "color",
  ...props
}: DevPilotIconProps) {
  const mono = variant === "mono";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <defs>
        <linearGradient id="devpilot-gradient" x1="8" x2="56" y1="8" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#06B6D4" />
        </linearGradient>
      </defs>

      <rect
        x="8"
        y="8"
        width="48"
        height="48"
        rx="14"
        fill={mono ? "#111827" : "url(#devpilot-gradient)"}
      />
      <path
        d="M20 18h14.5A11.5 11.5 0 0 1 46 29.5 11.5 11.5 0 0 1 34.5 41H20V18Zm8 8v15h6.5a7.5 7.5 0 0 0 0-15H28Z"
        fill="white"
      />
      <path d="M38 18h8v28h-8z" fill="white" opacity={mono ? 0.9 : 1} />
    </svg>
  );
}