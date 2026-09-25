import type { SVGProps } from "react"

export function LanguageIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.8 2.5 4.2 5.7 4.2 9S14.8 18.5 12 21c-2.8-2.5-4.2-5.7-4.2-9S9.2 5.5 12 3Z" />
      <path d="M7.5 7.5c1.1 1.2 2.3 1.8 4.5 1.8s3.4-.6 4.5-1.8" />
      <path d="M7.5 16.5c1.1-1.2 2.3-1.8 4.5-1.8s3.4.6 4.5 1.8" />
    </svg>
  )
}

export default LanguageIcon
