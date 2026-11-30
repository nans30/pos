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

export function MapThumbnailSvg({
  variant = 0,
  cityCode = 'NYC',
  ...props
}: SVGProps<SVGSVGElement> & { variant?: number; cityCode?: string }) {
  const v = variant % 6
  const pinPos = [
    { x: 76, y: 50 },
    { x: 64, y: 46 },
    { x: 86, y: 54 },
    { x: 70, y: 48 },
    { x: 80, y: 44 },
    { x: 68, y: 52 },
  ][v]

  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden="true" {...props}>
      <rect width="160" height="120" rx="12" fill="#E6F4E8" />

      {/* Park & Waterfront Zones (unique per branch) */}
      {v === 0 && (
        <>
          <rect x="10" y="12" width="38" height="28" rx="6" fill="#C9E9C8" />
          <rect x="112" y="74" width="38" height="34" rx="6" fill="#C9E9C8" />
        </>
      )}
      {v === 1 && (
        <>
          <rect x="44" y="28" width="52" height="36" rx="6" fill="#B8E4B6" />
          <rect x="108" y="80" width="42" height="28" rx="6" fill="#C9E9C8" />
        </>
      )}
      {v === 2 && (
        <>
          <path d="M0 0H42C36 42 46 82 28 120H0V0Z" fill="#B7DFD8" />
          <rect x="110" y="16" width="38" height="32" rx="6" fill="#C9E9C8" />
        </>
      )}
      {v === 3 && (
        <>
          <path d="M0 78C48 72 96 92 160 70V88C96 108 48 88 0 96V78Z" fill="#B7DFD8" />
          <rect x="16" y="14" width="42" height="30" rx="6" fill="#C9E9C8" />
        </>
      )}
      {v === 4 && (
        <>
          <path d="M114 0H160V120H126C116 84 128 42 114 0Z" fill="#B7DFD8" />
          <rect x="14" y="66" width="40" height="38" rx="6" fill="#C9E9C8" />
        </>
      )}
      {v === 5 && (
        <>
          <rect x="18" y="16" width="34" height="34" rx="6" fill="#C9E9C8" />
          <rect x="104" y="68" width="44" height="36" rx="6" fill="#C9E9C8" />
        </>
      )}

      {/* Subtle City Blocks */}
      <rect x="56" y="12" width="24" height="16" rx="3" fill="#D4EAD7" />
      <rect x="92" y="14" width="28" height="18" rx="3" fill="#D4EAD7" />
      <rect x="14" y="48" width="26" height="20" rx="3" fill="#D4EAD7" />
      <rect x="52" y="78" width="32" height="24" rx="3" fill="#D4EAD7" />

      {/* Minor Streets */}
      <path
        d="M0 36H160M0 72H160M44 0V120M102 0V120"
        stroke="#FFFFFF"
        strokeWidth="4.5"
        opacity="0.92"
      />
      <path
        d="M0 18H160M0 98H160M22 0V120M74 0V120M132 0V120"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        opacity="0.72"
      />

      {/* Primary Avenue / Highlighted Route */}
      {v % 2 === 0 ? (
        <path
          d="M-6 108L66 56L166 18"
          stroke="#224F10"
          strokeWidth="5"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M12 -6L64 46L148 124"
          stroke="#224F10"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}

      {/* Pin Halo & Teardrop Marker */}
      <circle cx={pinPos.x} cy={pinPos.y + 6} r="15" fill="#B0E454" opacity="0.45" />
      <path
        d={`M${pinPos.x} ${pinPos.y - 18}C${pinPos.x - 9} ${pinPos.y - 18} ${pinPos.x - 16} ${pinPos.y - 11} ${pinPos.x - 16} ${pinPos.y - 2}C${pinPos.x - 16} ${pinPos.y + 8} ${pinPos.x} ${pinPos.y + 18} ${pinPos.x} ${pinPos.y + 18}C${pinPos.x} ${pinPos.y + 18} ${pinPos.x + 16} ${pinPos.y + 8} ${pinPos.x + 16} ${pinPos.y - 2}C${pinPos.x + 16} ${pinPos.y - 11} ${pinPos.x + 9} ${pinPos.y - 18} ${pinPos.x} ${pinPos.y - 18}Z`}
        fill="#06231D"
        stroke="#FFFFFF"
        strokeWidth="2"
      />
      <circle cx={pinPos.x} cy={pinPos.y - 2} r="5.5" fill="#B0E454" />

      {/* Crisp City Code Chip */}
      <rect x="8" y="92" width="38" height="20" rx="6" fill="#06231D" />
      <text
        x="27"
        y="105.5"
        textAnchor="middle"
        fill="#FFFDEE"
        fontSize="9"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
        letterSpacing="0.8"
      >
        {cityCode}
      </text>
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

export function SearchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.6-3.6" strokeLinecap="round" />
    </svg>
  )
}
