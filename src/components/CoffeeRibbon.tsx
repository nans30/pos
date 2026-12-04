const COFFEE_ASSETS = [
  { id: 'mocha', label: 'MOCHA FRAPP', image: '/images/menu/frappe-chocolate.jpg' },
  { id: 'caramel', label: 'CARAMEL RIBBON', image: '/images/menu/frappe-caramel-choc.jpg' },
  { id: 'beans', label: 'WHOLE ARABICA BEAN', image: '/images/menu/whole-bean-bag.jpg' },
  { id: 'hazelnut', label: 'HAZELNUT COLD BREW', image: '/images/menu/hazelnut-cold-brew.jpg' },
  { id: 'matcha', label: 'CEREMONIAL MATCHA', image: '/images/menu/frappe-matcha.jpg' },
  { id: 'vanilla', label: 'VANILLA CRUMBLE', image: '/images/menu/frappe-crumble.jpg' },
  { id: 'berry', label: 'STRAWBERRY SWIRL', image: '/images/menu/frappe-strawberry-swirl.jpg' },
  { id: 'croissant', label: 'ALMOND PASTRY', image: '/images/menu/almond-croissant.jpg' },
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
