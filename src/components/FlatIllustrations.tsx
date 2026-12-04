export function FlatIcedMochaSvg() {
  return (
    <svg
      viewBox="0 0 320 220"
      width="320"
      height="220"
      role="img"
      aria-label="Flat 2D illustration of an iced mocha cup with whipped cream and coffee beans"
      className="flat-poster-svg"
    >
      <rect width="320" height="220" rx="14" fill="#F4EFE3" />
      {/* Soft flat sun arch behind cup */}
      <circle cx="160" cy="126" r="76" fill="#DCEFD8" />
      {/* Green straw */}
      <rect x="155" y="18" width="10" height="60" rx="4" fill="#1F6F50" />
      {/* Dome lid */}
      <path d="M114 78C114 52 135 38 160 38C185 38 206 52 206 78Z" fill="#FFFFFF" stroke="#183D32" strokeWidth="3.5" />
      {/* Flat whipped cream swirls */}
      <path d="M126 78C128 62 142 54 160 54C178 54 192 62 194 78Z" fill="#FFFDF6" />
      <path d="M138 66C146 61 174 61 182 66" stroke="#5A2E19" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* Cup rim */}
      <rect x="108" y="76" width="104" height="10" rx="5" fill="#FFFFFF" stroke="#183D32" strokeWidth="3.5" />
      {/* Cup body */}
      <path d="M116 86H204L192 194C191 198 188 200 184 200H136C132 200 129 198 128 194L116 86Z" fill="#6F3F26" stroke="#183D32" strokeWidth="3.5" />
      {/* Flat mocha swirl layers */}
      <path d="M120 116C140 124 178 108 200 118L196 144C174 134 142 150 123 142Z" fill="#4B2514" />
      <path d="M125 162C146 170 176 156 194 166L191 194H129Z" fill="#36190C" />
      {/* Flat siren badge */}
      <circle cx="160" cy="142" r="20" fill="#1F6F50" stroke="#FFFDEE" strokeWidth="3" />
      <path d="M160 131L163 139L171 139L165 144L167 152L160 147L153 152L155 144L149 139L157 139Z" fill="#FFFDEE" />
      {/* Flat roasted beans flanking cup */}
      <g transform="translate(64 166) rotate(-22)">
        <ellipse cx="0" cy="0" rx="16" ry="11" fill="#4B2514" />
        <path d="M-10 0C-3 -3 3 3 10 0" stroke="#F4EFE3" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(254 164) rotate(24)">
        <ellipse cx="0" cy="0" rx="15" ry="10" fill="#6F3F26" />
        <path d="M-9 0C-3 -3 3 3 9 0" stroke="#F4EFE3" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
      {/* Flat ice cubes */}
      <rect x="60" y="68" width="22" height="22" rx="5" transform="rotate(-14 71 79)" fill="#CDEAF6" stroke="#183D32" strokeWidth="2.5" />
      <rect x="242" y="76" width="20" height="20" rx="5" transform="rotate(16 252 86)" fill="#CDEAF6" stroke="#183D32" strokeWidth="2.5" />
    </svg>
  )
}

export function FlatColdBrewRoastSvg() {
  return (
    <svg
      viewBox="0 0 220 220"
      width="200"
      height="200"
      role="img"
      aria-label="Flat 2D illustration of cold brew pitcher and roasted hazelnut beans"
      className="flat-roast-svg"
    >
      <circle cx="110" cy="110" r="98" fill="#FFFDF4" stroke="#183D32" strokeWidth="4" />
      <circle cx="110" cy="110" r="82" fill="#E6F2DC" />
      {/* Flat tall cold brew glass */}
      <path d="M76 58H144L135 166C134.5 170 131.5 173 127.5 173H92.5C88.5 173 85.5 170 85 166L76 58Z" fill="#3B2012" stroke="#183D32" strokeWidth="3.5" />
      {/* Cold foam layer */}
      <path d="M78 62H142L140 88C124 94 96 82 80 90Z" fill="#F5E5C7" />
      {/* Ice cubes inside */}
      <rect x="88" y="98" width="18" height="18" rx="4" transform="rotate(-10 97 107)" fill="#8B5A3C" opacity="0.65" />
      <rect x="112" y="106" width="18" height="18" rx="4" transform="rotate(12 121 115)" fill="#8B5A3C" opacity="0.65" />
      {/* Hazelnut accent */}
      <circle cx="152" cy="156" r="16" fill="#B67237" stroke="#183D32" strokeWidth="3" />
      <path d="M138 150C144 142 160 142 166 150Z" fill="#6F3F26" />
      {/* Coffee leaf */}
      <path d="M52 146C52 126 68 118 82 122C80 138 68 148 52 146Z" fill="#2A6F4E" stroke="#183D32" strokeWidth="2.8" />
    </svg>
  )
}

export function FlatCoffeeBadgeSvg({ variant }: { variant: 'left' | 'right' }) {
  if (variant === 'left') {
    return (
      <svg viewBox="0 0 88 88" width="84" height="84" aria-hidden="true">
        <rect width="88" height="88" rx="14" fill="#F3EFE2" />
        <circle cx="44" cy="44" r="30" fill="#DCEFD8" />
        <ellipse cx="38" cy="48" rx="14" ry="10" transform="rotate(-26 38 48)" fill="#5A2E19" />
        <path d="M29 52C35 48 41 48 47 44" stroke="#F3EFE2" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <ellipse cx="56" cy="36" rx="11" ry="8" transform="rotate(20 56 36)" fill="#8B5434" />
        <path d="M49 34C54 36 58 36 63 38" stroke="#F3EFE2" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 88 88" width="84" height="84" aria-hidden="true">
      <rect width="88" height="88" rx="14" fill="#F3EFE2" />
      <circle cx="44" cy="44" r="30" fill="#E8F1DC" />
      <rect x="30" y="28" width="28" height="36" rx="5" fill="#1F6F50" />
      <rect x="27" y="24" width="34" height="7" rx="3.5" fill="#FFFFFF" stroke="#183D32" strokeWidth="2" />
      <circle cx="44" cy="47" r="7" fill="#FFFDEE" />
      <path d="M44 16V24" stroke="#183D32" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
