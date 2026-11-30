interface CustomCupPreviewProps {
  baseId: string
  baseName: string
  milkId: string
  milkLabel: string
  sweetness: string
  toppingId: string
  toppingLabel: string
}

interface DrinkVisual {
  topColor: string
  bottomColor: string
  syrupColor: string
  drizzleColor: string
  hasVanillaSpecks?: boolean
  hasNutCrumble?: boolean
}

const DRINK_VISUALS: Record<string, DrinkVisual> = {
  'mocha-frapp': {
    topColor: '#6B3E26',
    bottomColor: '#2E1408',
    syrupColor: '#1E0B04',
    drizzleColor: '#3B1A0B',
  },
  'caramel-latte': {
    topColor: '#D9933B',
    bottomColor: '#8F4E12',
    syrupColor: '#B86314',
    drizzleColor: '#C97218',
  },
  'vanilla-bean': {
    topColor: '#F7F0DF',
    bottomColor: '#DECBA8',
    syrupColor: '#C9B28B',
    drizzleColor: '#B59B70',
    hasVanillaSpecks: true,
  },
  'hazelnut-brew': {
    topColor: '#7A5233',
    bottomColor: '#2E1B0E',
    syrupColor: '#4A2B15',
    drizzleColor: '#A67546',
    hasNutCrumble: true,
  },
}

const MILK_COLORS: Record<string, string> = {
  whole: '#FFFFFF',
  oat: '#EFE0C4',
  almond: '#E6D4B8',
}

export function CustomCupPreview({
  baseId,
  baseName,
  milkId,
  milkLabel,
  sweetness,
  toppingId,
  toppingLabel,
}: CustomCupPreviewProps) {
  const drink = DRINK_VISUALS[baseId] ?? DRINK_VISUALS['mocha-frapp']
  const milkColor = MILK_COLORS[milkId] ?? '#FFFFFF'
  const syrupOpacity =
    sweetness === 'Standard Syrup' ? 0.85 : sweetness === 'Half Sweet' ? 0.42 : 0

  return (
    <div className="cup-preview-box" aria-live="polite">
      <svg
        viewBox="0 0 180 230"
        className="cup-preview-svg"
        role="img"
        aria-label={`Live preview of ${baseName} with ${milkLabel}, ${sweetness}, and ${toppingLabel}`}
      >
        <defs>
          <linearGradient id="custom-drink-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={drink.topColor} />
            <stop offset="100%" stopColor={drink.bottomColor} />
          </linearGradient>
          <clipPath id="custom-cup-body">
            <path d="M40 72H140L128 202C127.4 208.5 122 213 115.5 213H64.5C58 213 52.6 208.5 52 202L40 72Z" />
          </clipPath>
        </defs>

        {/* Signature Green Straw */}
        <rect
          x="86"
          y="10"
          width="9"
          height="72"
          rx="4.5"
          fill="#076653"
          transform="rotate(6 90 46)"
        />

        {/* TOPPING: Whipped Cream Mound (inside dome lid) */}
        {toppingId === 'whip' && (
          <g className="cup-layer-pop">
            <path
              d="M52 72C48 56 62 46 74 44C76 32 98 28 106 42C120 44 132 56 128 72Z"
              fill="#FFFDF7"
              stroke="#E8DFCF"
              strokeWidth="1.5"
            />
            <path
              d="M64 64C74 58 102 58 114 64"
              fill="none"
              stroke="#EAE0CE"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Flavor Drizzle over Whipped Cream */}
            <path
              d="M62 66C70 50 82 54 90 42C98 54 110 48 118 66"
              fill="none"
              stroke={drink.drizzleColor}
              strokeWidth="3"
              strokeLinecap="round"
              opacity={sweetness === 'Unsweetened' ? 0.35 : 0.9}
            />
            {drink.hasNutCrumble && (
              <g fill="#5C3A21">
                <circle cx="76" cy="48" r="2.2" />
                <circle cx="94" cy="44" r="2" />
                <circle cx="105" cy="54" r="2.2" />
                <circle cx="84" cy="58" r="1.8" />
              </g>
            )}
          </g>
        )}

        {/* Dome Lid */}
        <path
          d="M40 72C40 42 62 28 90 28C118 28 140 42 140 72"
          fill="rgba(255, 255, 255, 0.08)"
          stroke="currentColor"
          strokeWidth="3"
        />

        {/* Cup Liquid Layers */}
        <g clipPath="url(#custom-cup-body)">
          {/* Base Coffee Fill */}
          <rect
            x="34"
            y="72"
            width="112"
            height="148"
            fill="url(#custom-drink-grad)"
          />

          {/* Milk Swirl Layer (changes by Whole / Oat / Almond) */}
          <path
            d="M34 114C62 100 96 130 146 108V140C100 160 62 132 34 146Z"
            fill={milkColor}
            opacity="0.5"
            style={{ transition: 'fill 260ms ease' }}
          />
          <path
            d="M34 156C72 142 106 168 146 150V172C108 188 70 166 34 178Z"
            fill={milkColor}
            opacity="0.32"
            style={{ transition: 'fill 260ms ease' }}
          />

          {/* Sweetness Syrup Drizzle Layer */}
          {syrupOpacity > 0 && (
            <g opacity={syrupOpacity} style={{ transition: 'opacity 220ms ease' }}>
              <path
                d="M46 184C68 198 112 198 134 184L130 214H50Z"
                fill={drink.syrupColor}
              />
              <path
                d="M44 96Q62 114 48 138M136 102Q118 122 132 148"
                fill="none"
                stroke={drink.syrupColor}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Vanilla Bean Specks */}
          {drink.hasVanillaSpecks && (
            <g fill="#3E2A19" opacity="0.65">
              <circle cx="64" cy="118" r="1.4" />
              <circle cx="108" cy="126" r="1.3" />
              <circle cx="82" cy="166" r="1.5" />
              <circle cx="116" cy="176" r="1.2" />
              <circle cx="68" cy="186" r="1.4" />
              <circle cx="96" cy="102" r="1.2" />
            </g>
          )}

          {/* Floating Ice Cubes */}
          <g fill="#FFFFFF" opacity={toppingId === 'none' ? 0.34 : 0.22}>
            <rect x="54" y="84" width="22" height="20" rx="4" transform="rotate(-12 65 94)" />
            <rect x="96" y="88" width="24" height="20" rx="4" transform="rotate(14 108 98)" />
            <rect x="74" y="102" width="20" height="18" rx="4" transform="rotate(6 84 111)" />
          </g>

          {/* TOPPING: Cold Foam Cap */}
          {toppingId === 'foam' && (
            <g className="cup-layer-pop">
              <rect x="34" y="72" width="112" height="28" fill="#FAF4E8" />
              <path
                d="M34 98Q62 106 90 98T146 98V106H34Z"
                fill="#FAF4E8"
                opacity="0.88"
              />
              <circle cx="64" cy="84" r="2.2" fill="#E6DBC6" />
              <circle cx="108" cy="82" r="2.8" fill="#E6DBC6" />
              <circle cx="88" cy="88" r="1.8" fill="#E6DBC6" />
            </g>
          )}
        </g>

        {/* Glass Rim & Outline */}
        <path
          d="M40 72H140L128 202C127.4 208.5 122 213 115.5 213H64.5C58 213 52.6 208.5 52 202L40 72Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="33" y="68" width="114" height="8" rx="4" fill="currentColor" />

        {/* Center Brand Emblem */}
        <circle cx="90" cy="146" r="18" fill="#076653" stroke="#FFFDEE" strokeWidth="2.2" />
        <path
          d="M90 136L92.4 142.2L98.8 142.8L93.9 147L95.5 153.2L90 149.7L84.5 153.2L86.1 147L81.2 142.8L87.6 142.2L90 136Z"
          fill="#FFFDEE"
        />
      </svg>

      <div className="cup-preview-caption">
        <p className="cup-preview-name">{baseName}</p>
        <p className="cup-preview-specs">
          {milkLabel} · {sweetness} · {toppingLabel}
        </p>
      </div>
    </div>
  )
}
