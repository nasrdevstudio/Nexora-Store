import React from "react"

interface NexoraLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number
  className?: string
  withGlow?: boolean
}

export function NexoraLogo({
  size = 34,
  className = "",
  withGlow: _withGlow = false,
  ...props
}: NexoraLogoProps) {
  void _withGlow
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      {...props}
    >
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        stroke="currentColor"
        strokeOpacity="0.24"
        strokeWidth="1.25"
      />
      <path
        d="M14 34V14"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      <path
        d="M34 34V14"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      <path
        d="M14 14L34 34"
        stroke="var(--brass)"
        strokeWidth="2.6"
        strokeLinecap="square"
      />
    </svg>
  )
}
