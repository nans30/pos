import type { SVGProps } from 'react'

export function BrandEmblem(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="14 6 39 43" fill="none" aria-hidden="true" {...props}>
      {/* Organic steam wisp */}
      <path
        className="brand-mark-primary"
        d="M32.5 19.5C28.5 17.5 27.5 13 30.8 10.2C32.4 8.8 34.4 9.5 34.8 11.1C35.2 12.6 33.8 13.7 32.7 13.2C32 14.5 32.8 16.4 35.2 17.5Z"
      />

      {/* Coffee bean left half */}
      <path
        className="brand-mark-primary"
        d="M33.2 16.8C29.4 17.8 27.2 21.8 28.4 25.8C29.4 29.1 32.6 31.3 36.2 31.3C34.2 28.2 34.1 24.4 36.4 21.3C37.4 19.9 37.3 18.2 36.1 17C35.2 16.7 34.2 16.6 33.2 16.8Z"
      />

      {/* Coffee bean right half (accent) */}
      <path
        className="brand-mark-secondary"
        d="M38.2 17.6C39.6 19.1 39.7 21.3 38.4 23C36.4 25.6 36.4 28.6 38.4 31.1C42.1 30.3 44.6 26.6 43.8 22.7C43.2 19.9 40.9 18 38.2 17.6Z"
      />

      {/* Bold organic Cairé 'C' */}
      <path
        className="brand-mark-primary"
        d="M37.5 41.2C35.2 44.3 31.6 46 27.6 45.6C22.4 45.1 19 41.3 19.2 36.1C19.4 30.8 23.4 27 28.6 27C30.4 27 31.9 27.5 33.1 28.3C34.5 29.2 34.8 31.1 33.7 32.3C32.7 33.4 31 33.5 29.7 32.7C29 32.2 28.2 32 27.4 32.1C25.3 32.3 23.9 34 23.9 36.2C23.9 38.6 25.7 40.3 28.1 40.4C30.1 40.5 31.9 39.6 33.2 38C34.2 36.7 36.1 36.6 37.3 37.7C38.4 38.7 38.5 40 37.5 41.2Z"
      />

      {/* Splash droplets */}
      <path
        className="brand-mark-primary"
        d="M41.2 37.8C43.1 36.1 45.4 35.1 47.4 35.3C46.4 37.1 44.3 38.4 41.8 38.9C41.1 39 40.7 38.3 41.2 37.8Z"
      />
      <path
        className="brand-mark-primary"
        d="M42.6 42.1C44.7 41.6 46.8 42.1 48.2 43.2C46.4 44.1 44.2 44.2 42.4 43.3C41.8 43 41.9 42.2 42.6 42.1Z"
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
      <rect width="160" height="120" rx="12" fill="#F5EFE1" />

      {/* Park & Waterfront Zones (unique per branch) */}
      {v === 0 && (
        <>
          <rect x="10" y="12" width="38" height="28" rx="6" fill="#DFC8A0" />
          <rect x="112" y="74" width="38" height="34" rx="6" fill="#DFC8A0" />
        </>
      )}
      {v === 1 && (
        <>
          <rect x="44" y="28" width="52" height="36" rx="6" fill="#D9BF93" />
          <rect x="108" y="80" width="42" height="28" rx="6" fill="#DFC8A0" />
        </>
      )}
      {v === 2 && (
        <>
          <path d="M0 0H42C36 42 46 82 28 120H0V0Z" fill="#C7D9E6" />
          <rect x="110" y="16" width="38" height="32" rx="6" fill="#DFC8A0" />
        </>
      )}
      {v === 3 && (
        <>
          <path d="M0 78C48 72 96 92 160 70V88C96 108 48 88 0 96V78Z" fill="#C7D9E6" />
          <rect x="16" y="14" width="42" height="30" rx="6" fill="#DFC8A0" />
        </>
      )}
      {v === 4 && (
        <>
          <path d="M114 0H160V120H126C116 84 128 42 114 0Z" fill="#C7D9E6" />
          <rect x="14" y="66" width="40" height="38" rx="6" fill="#DFC8A0" />
        </>
      )}
      {v === 5 && (
        <>
          <rect x="18" y="16" width="34" height="34" rx="6" fill="#DFC8A0" />
          <rect x="104" y="68" width="44" height="36" rx="6" fill="#DFC8A0" />
        </>
      )}

      {/* Subtle City Blocks */}
      <rect x="56" y="12" width="24" height="16" rx="3" fill="#EADCC1" />
      <rect x="92" y="14" width="28" height="18" rx="3" fill="#EADCC1" />
      <rect x="14" y="48" width="26" height="20" rx="3" fill="#EADCC1" />
      <rect x="52" y="78" width="32" height="24" rx="3" fill="#EADCC1" />

      {/* Minor Streets */}
      <path
        d="M0 36H160M0 72H160M44 0V120M102 0V120"
        stroke="#FFFDF8"
        strokeWidth="4.5"
        opacity="0.94"
      />
      <path
        d="M0 18H160M0 98H160M22 0V120M74 0V120M132 0V120"
        stroke="#FFFDF8"
        strokeWidth="2.5"
        opacity="0.78"
      />

      {/* Primary Avenue / Highlighted Route */}
      {v % 2 === 0 ? (
        <path
          d="M-6 108L66 56L166 18"
          stroke="#790D16"
          strokeWidth="5"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M12 -6L64 46L148 124"
          stroke="#790D16"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}

      {/* Pin Halo & Teardrop Marker */}
      <circle cx={pinPos.x} cy={pinPos.y + 6} r="15" fill="#790D16" opacity="0.2" />
      <path
        d={`M${pinPos.x} ${pinPos.y - 18}C${pinPos.x - 9} ${pinPos.y - 18} ${pinPos.x - 16} ${pinPos.y - 11} ${pinPos.x - 16} ${pinPos.y - 2}C${pinPos.x - 16} ${pinPos.y + 8} ${pinPos.x} ${pinPos.y + 18} ${pinPos.x} ${pinPos.y + 18}C${pinPos.x} ${pinPos.y + 18} ${pinPos.x + 16} ${pinPos.y + 8} ${pinPos.x + 16} ${pinPos.y - 2}C${pinPos.x + 16} ${pinPos.y - 11} ${pinPos.x + 9} ${pinPos.y - 18} ${pinPos.x} ${pinPos.y - 18}Z`}
        fill="#790D16"
        stroke="#FFFDF8"
        strokeWidth="2"
      />
      <circle cx={pinPos.x} cy={pinPos.y - 2} r="5.5" fill="#F5EFE1" />

      {/* Crisp City Code Chip */}
      <rect x="8" y="92" width="38" height="20" rx="6" fill="#2A0B0D" />
      <text
        x="27"
        y="105.5"
        textAnchor="middle"
        fill="#F5EFE1"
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
