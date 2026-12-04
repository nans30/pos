const INGREDIENTS = [
  { id: 'bean', label: 'ARABICA BEANS' },
  { id: 'espresso', label: 'DOUBLE ESPRESSO' },
  { id: 'oat', label: 'OAT & DAIRY MILK' },
  { id: 'cocoa', label: 'DARK COCOA' },
  { id: 'ice', label: 'MICRO-ICE' },
  { id: 'vanilla', label: 'VANILLA BEAN' },
  { id: 'caramel', label: 'CARAMEL SWIRL' },
  { id: 'matcha', label: 'MATCHA LEAF' },
] as const

function IngredientSvg({ id }: { id: (typeof INGREDIENTS)[number]['id'] }) {
  switch (id) {
    case 'bean':
      return (
        <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
          <ellipse cx="14" cy="14" rx="10" ry="7.5" transform="rotate(-28 14 14)" fill="#6B3E26" />
          <path d="M8.5 17.5C11.5 14 16.5 14 19.5 10.5" stroke="#FFFDEE" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      )
    case 'espresso':
      return (
        <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
          <rect x="6" y="10" width="13" height="11" rx="2.5" fill="#1F4D3B" />
          <path d="M19 12.5H21.5C22.8 12.5 23.5 13.4 23.5 14.8C23.5 16.2 22.8 17 21.5 17H19" stroke="#1F4D3B" strokeWidth="2.2" fill="none" />
          <path d="M9.5 7.5C9.5 6 11 5.5 11 4M14.5 7.5C14.5 6 16 5.5 16 4" stroke="#B68A52" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      )
    case 'oat':
      return (
        <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
          <path d="M9 7L14 4L19 7V22C19 23.1 18.1 24 17 24H11C9.9 24 9 23.1 9 22V7Z" fill="#EFE4C8" />
          <rect x="9" y="12" width="10" height="5" fill="#2A6F4E" />
          <circle cx="14" cy="14.5" r="1.6" fill="#FFFDEE" />
        </svg>
      )
    case 'cocoa':
      return (
        <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
          <rect x="6" y="6" width="16" height="16" rx="3" fill="#4A2717" />
          <path d="M14 6V22M6 14H22" stroke="#7A4930" strokeWidth="1.6" />
        </svg>
      )
    case 'ice':
      return (
        <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
          <rect x="6" y="8" width="11" height="11" rx="2.5" fill="#C6E9F7" />
          <rect x="13" y="12" width="9" height="9" rx="2" fill="#8CD0EB" />
          <path d="M8.5 11.5H12.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'vanilla':
      return (
        <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
          <circle cx="14" cy="14" r="3" fill="#E3B23C" />
          <ellipse cx="14" cy="7.5" rx="2.4" ry="4" fill="#FAF0D7" />
          <ellipse cx="14" cy="20.5" rx="2.4" ry="4" fill="#FAF0D7" />
          <ellipse cx="7.5" cy="14" rx="4" ry="2.4" fill="#FAF0D7" />
          <ellipse cx="20.5" cy="14" rx="4" ry="2.4" fill="#FAF0D7" />
        </svg>
      )
    case 'caramel':
      return (
        <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
          <path d="M14 4C14 4 21 12.2 21 17C21 20.9 17.9 24 14 24C10.1 24 7 20.9 7 17C7 12.2 14 4 14 4Z" fill="#D9822B" />
          <path d="M11 16.5C11 18.8 12.5 20.2 14.5 20.2" stroke="#FBE0B4" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      )
    case 'matcha':
      return (
        <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
          <path d="M6 21C6 11 13 6 22 6C22 15 17 22 6 21Z" fill="#5D9E47" />
          <path d="M8 19L18.5 9.5" stroke="#DFF5C8" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
  }
}

export function CoffeeRibbon() {
  const track = [...INGREDIENTS, ...INGREDIENTS]

  return (
    <div className="coffee-ribbon" aria-hidden="true">
      <div className="coffee-ribbon-track">
        {track.map((item, idx) => (
          <div key={`${item.id}-${idx}`} className="coffee-ribbon-item">
            <span className="coffee-ribbon-icon">
              <IngredientSvg id={item.id} />
            </span>
            <span className="coffee-ribbon-label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
