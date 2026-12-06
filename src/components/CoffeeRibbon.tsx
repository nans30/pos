const COFFEE_ASSETS = [
  { id: 'mocha', label: 'MOCHA FRAPP', image: '/images/menu/frappe-chocolate.png' },
  { id: 'caramel', label: 'CARAMEL RIBBON', image: '/images/menu/frappe-caramel-choc.png' },
  { id: 'beans', label: 'WHOLE ARABICA BEAN', image: '/images/menu/whole-bean-bag.png' },
  { id: 'hazelnut', label: 'HAZELNUT COLD BREW', image: '/images/menu/hazelnut-cold-brew.png' },
  { id: 'matcha', label: 'CEREMONIAL MATCHA', image: '/images/menu/frappe-matcha.png' },
  { id: 'vanilla', label: 'VANILLA CRUMBLE', image: '/images/menu/frappe-crumble.png' },
  { id: 'berry', label: 'STRAWBERRY SWIRL', image: '/images/menu/frappe-strawberry-swirl.png' },
  { id: 'croissant', label: 'ALMOND PASTRY', image: '/images/menu/almond-croissant.png' },
] as const

export function CoffeeRibbon() {
  const track = [...COFFEE_ASSETS, ...COFFEE_ASSETS]

  return (
    <div className="coffee-ribbon" aria-hidden="true">
      <div className="coffee-ribbon-track">
        {track.map((item, idx) => (
          <div key={`${item.id}-${idx}`} className="coffee-ribbon-item">
            <span className="coffee-ribbon-thumb">
              <img
                src={item.image}
                alt=""
                width={32}
                height={32}
                loading="lazy"
              />
            </span>
            <span className="coffee-ribbon-label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
