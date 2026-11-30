import type { SVGProps } from 'react'

export function BrandEmblem(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
      <circle cx="24" cy="24" r="22" fill="#076653" stroke="#FFFDEE" strokeWidth="2" />
      <circle cx="24" cy="24" r="16.5" stroke="#E3EF26" strokeWidth="1.2" strokeDasharray="2 2.5" />
      <path
        d="M24 10L26.2 15.8L32 16.3L27.6 20.1L29 26L24 22.8L19 26L20.4 20.1L16 16.3L21.8 15.8L24 10Z"
        fill="#FFFDEE"
      />
      <path
        d="M15.5 28.5C18 32 20.8 33.5 24 33.5C27.2 33.5 30 32 32.5 28.5"
        stroke="#E3EF26"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M19 31.5C20.5 34.2 22.1 35.8 24 35.8C25.9 35.8 27.5 34.2 29 31.5"
        stroke="#E2FBCE"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function BagIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path d="M6 8h12l-1 12H7L6 8Z" strokeLinejoin="round" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
    </svg>
  )
}

export function UserIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5.5 19.5c1.2-3.2 3.6-4.8 6.5-4.8s5.3 1.6 6.5 4.8" strokeLinecap="round" />
    </svg>
  )
}

export function ChevronIcon({
  direction = 'right',
  ...props
}: SVGProps<SVGSVGElement> & { direction?: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      {direction === 'left' ? (
        <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  )
}

export function MenuIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  )
}

export function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  )
}

export function MapThumbnailSvg(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 96" fill="none" aria-hidden="true" {...props}>
      <rect width="120" height="96" rx="10" fill="#E2FBCE" />
      <path d="M0 24H120M0 60H120M34 0V96M82 0V96" stroke="#076653" strokeWidth="2" opacity="0.35" />
      <path d="M12 88L54 44L108 18" stroke="#076653" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="58" cy="42" r="10" fill="#06231D" />
      <circle cx="58" cy="42" r="4" fill="#E3EF26" />
    </svg>
  )
}

export function CoffeeBeanAccent(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 28" fill="none" aria-hidden="true" {...props}>
      <ellipse cx="20" cy="14" rx="17" ry="11" fill="#3A2218" stroke="#8EB69B" strokeOpacity="0.25" />
      <path d="M6 15C13 11 26 17 34 12" stroke="#1A0E09" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export function PauseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  )
}

export function PlayIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7 5.5v13l11-6.5-11-6.5Z" />
    </svg>
  )
}

export function SunIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path
        d="M12 2.5v2.5M12 19v2.5M4.5 12H2M22 12h-2.5M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function MoonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path
        d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
