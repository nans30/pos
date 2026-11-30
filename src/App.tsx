import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  BRANCHES,
  CAFE_PASSES,
  CATEGORIES,
  MENU_ITEMS,
  POUR_PILLARS,
  type BranchLocation,
  type CafePass,
  type MenuCategory,
  type MenuItem,
} from './data/catalog'
import {
  BagIcon,
  BrandEmblem,
  CloseIcon,
  MapThumbnailSvg,
  MenuIcon,
  PauseIcon,
  PlayIcon,
  UserIcon,
} from './components/Icons'

interface CartEntry {
  id: string
  name: string
  subtitle: string
  price: number
  image: string
  imageAlt: string
  quantity: number
}

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'menu', label: 'Menu', href: '#menu' },
  { id: 'craft', label: 'Craft', href: '#craft' },
  { id: 'passes', label: 'Passes', href: '#passes' },
  { id: 'branches', label: 'Branches', href: '#branches' },
  { id: 'contact', label: 'Contact', href: '#contact' },
]

const MILK_OPTIONS = [
  { id: 'whole', label: 'Whole Milk', extra: 0 },
  { id: 'oat', label: 'Oat Milk (+$0.75)', extra: 0.75 },
  { id: 'almond', label: 'Almond Milk (+$0.75)', extra: 0.75 },
]

const SWEETNESS_OPTIONS = ['Standard Syrup', 'Half Sweet', 'Unsweetened']
const TOPPING_OPTIONS = [
  { id: 'whip', label: 'Whipped Cream', extra: 0 },
  { id: 'foam', label: 'Cold Foam (+$1.00)', extra: 1.0 },
  { id: 'none', label: 'No Topping', extra: 0 },
]

export default function App() {
  const heroDrinks = useMemo(
    () => MENU_ITEMS.filter((item) => item.category === 'drinks'),
    []
  )

  const [activeNav, setActiveNav] = useState<string>('home')
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false)

  // Hero state
  const [heroDrinkId, setHeroDrinkId] = useState<string>(heroDrinks[0].id)
  const activeHeroDrink =
    heroDrinks.find((d) => d.id === heroDrinkId) ?? heroDrinks[0]

  // Ticker pause toggle (R-39)
  const [tickerPaused, setTickerPaused] = useState<boolean>(false)

  // Menu filter state (includes loading & empty states for R-27)
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('all')
  const [menuQuery, setMenuQuery] = useState<string>('')
  const [menuLoading, setMenuLoading] = useState<boolean>(false)

  const filteredItems = useMemo(() => {
    const query = menuQuery.trim().toLowerCase()
    return MENU_ITEMS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false
      if (!query) return true
      return (
        item.name.toLowerCase().includes(query) ||
        item.shortName.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      )
    })
  }, [activeCategory, menuQuery])

  // Live Cup Customizer state
  const [customBaseId, setCustomBaseId] = useState<string>(heroDrinks[0].id)
  const [customMilkId, setCustomMilkId] = useState<string>('oat')
  const [customSweetness, setCustomSweetness] = useState<string>('Half Sweet')
  const [customToppingId, setCustomToppingId] = useState<string>('whip')

  const customBase =
    heroDrinks.find((d) => d.id === customBaseId) ?? heroDrinks[0]
  const customMilk =
    MILK_OPTIONS.find((m) => m.id === customMilkId) ?? MILK_OPTIONS[0]
  const customTopping =
    TOPPING_OPTIONS.find((t) => t.id === customToppingId) ?? TOPPING_OPTIONS[0]
  const customPrice = customBase.price + customMilk.extra + customTopping.extra

  // Branches state
  const [showAllBranches, setShowAllBranches] = useState<boolean>(false)
  const [selectedBranch, setSelectedBranch] = useState<BranchLocation | null>(null)
  const [copiedBranchId, setCopiedBranchId] = useState<string | null>(null)
  const visibleBranches = showAllBranches ? BRANCHES : BRANCHES.slice(0, 4)

  // Cart drawer state
  const [cart, setCart] = useState<CartEntry[]>([])
  const [cartOpen, setCartOpen] = useState<boolean>(false)
  const [checkoutState, setCheckoutState] = useState<'idle' | 'submitting' | 'done'>('idle')
  const [lastOrderRef, setLastOrderRef] = useState<string>('')

  // Account modal state
  const [accountOpen, setAccountOpen] = useState<boolean>(false)
  const [memberEmail, setMemberEmail] = useState<string>('')
  const [memberError, setMemberError] = useState<string>('')
  const [signedInEmail, setSignedInEmail] = useState<string>('')

  // Contact form state
  const [contactName, setContactName] = useState<string>('')
  const [contactEmail, setContactEmail] = useState<string>('')
  const [contactNote, setContactNote] = useState<string>('')
  const [contactError, setContactError] = useState<string>('')
  const [contactStatus, setContactStatus] = useState<'idle' | 'submitting' | 'sent'>('idle')
  const [submittedSender, setSubmittedSender] = useState<string>('')

  // Newsletter state
  const [subEmail, setSubEmail] = useState<string>('')
  const [subMessage, setSubMessage] = useState<string>('')

  // Escape closes dialogs & drawers (R-26, R-32)
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setCartOpen(false)
        setAccountOpen(false)
        setSelectedBranch(null)
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0)
  const cartSubtotal = cart.reduce(
    (sum, entry) => sum + entry.price * entry.quantity,
    0
  )
  const cartTax = cartSubtotal * 0.08
  const cartTotal = cartSubtotal + cartTax

  function addEntryToCart(entry: Omit<CartEntry, 'quantity'>) {
    setCheckoutState('idle')
    setCart((prev) => {
      const existing = prev.find((item) => item.id === entry.id)
      if (existing) {
        return prev.map((item) =>
          item.id === entry.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prev, { ...entry, quantity: 1 }]
    })
    setCartOpen(true)
  }

  function addMenuItem(item: MenuItem) {
    addEntryToCart({
      id: item.id,
      name: item.name,
      subtitle: item.size,
      price: item.price,
      image: item.image,
      imageAlt: item.imageAlt,
    })
  }

  function addCustomCup() {
    const customId = `custom-${customBase.id}-${customMilk.id}-${customSweetness}-${customTopping.id}`
    addEntryToCart({
      id: customId,
      name: `Custom ${customBase.shortName}`,
      subtitle: `${customMilk.label.split(' (')[0]} · ${customSweetness} · ${customTopping.label.split(' (')[0]}`,
      price: customPrice,
      image: customBase.image,
      imageAlt: customBase.imageAlt,
    })
  }

  function addPassToBag(pass: CafePass) {
    addEntryToCart({
      id: pass.id,
      name: `${pass.name} Pass`,
      subtitle: pass.cadence,
      price: pass.price,
      image: '/images/mocha-frapp.jpg',
      imageAlt: 'Starbucks Cafe Pass visual',
    })
  }

  function updateQuantity(entryId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.id === entryId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    )
  }

  function handleCheckout() {
    if (cart.length === 0) return
    setCheckoutState('submitting')
    window.setTimeout(() => {
      const code = `SBX-${Math.floor(1000 + Math.random() * 9000)}`
      setLastOrderRef(code)
      setCart([])
      setCheckoutState('done')
    }, 320)
  }

  function handleCategoryChange(category: MenuCategory) {
    if (category === activeCategory) return
    setMenuLoading(true)
    setActiveCategory(category)
    window.setTimeout(() => {
      setMenuLoading(false)
    }, 160)
  }

  function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = contactName.trim()
    const cleanEmail = contactEmail.trim()
    if (!cleanName) {
      setContactError('Please enter your name before sending.')
      return
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setContactError('Please enter a valid email address.')
      return
    }
    setContactError('')
    setContactStatus('submitting')
    window.setTimeout(() => {
      setSubmittedSender(cleanName)
      setContactStatus('sent')
      setContactName('')
      setContactEmail('')
      setContactNote('')
    }, 260)
  }

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const clean = subEmail.trim()
    if (!clean || !clean.includes('@')) {
      setSubMessage('Enter a valid email address to subscribe.')
      return
    }
    setSubMessage(`Subscribed ${clean} to seasonal menu updates.`)
    setSubEmail('')
  }

  function handleMemberSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const clean = memberEmail.trim()
    if (!clean || !clean.includes('@')) {
      setMemberError('Enter a valid email address to continue.')
      return
    }
    setMemberError('')
    setSignedInEmail(clean)
    setMemberEmail('')
  }

  async function copyBranchAddress(branch: BranchLocation) {
    try {
      await navigator.clipboard.writeText(branch.address)
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopiedBranchId(branch.id)
    window.setTimeout(() => setCopiedBranchId(null), 1800)
  }

  const leftPillars = POUR_PILLARS.filter((p) => p.side === 'left')
  const rightPillars = POUR_PILLARS.filter((p) => p.side === 'right')

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <a
            href="#home"
            className="brand-link"
            onClick={() => setActiveNav('home')}
          >
            <BrandEmblem className="brand-emblem" />
            <span>STARBUCKS</span>
          </a>

          <nav className="desktop-nav" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className={`nav-link${activeNav === link.id ? ' is-active' : ''}`}
                onClick={() => setActiveNav(link.id)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="Open member account"
              onClick={() => setAccountOpen(true)}
            >
              <UserIcon width={20} height={20} />
            </button>

            <button
              type="button"
              className="icon-btn icon-btn-accent"
              aria-label={`Open shopping bag with ${cartCount} items`}
              onClick={() => setCartOpen(true)}
            >
              <BagIcon width={20} height={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? (
                <CloseIcon width={20} height={20} />
              ) : (
                <MenuIcon width={20} height={20} />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-nav-panel" aria-label="Mobile navigation">
            <div className="container">
              <ul className="mobile-nav-list">
                {NAV_LINKS.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      className="mobile-nav-link"
                      onClick={() => {
                        setActiveNav(link.id)
                        setMobileMenuOpen(false)
                      }}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content">
        {/* SECTION 1: FULL-BLEED EDITORIAL POSTER HERO */}
        <section id="home" className="hero-band">
          <div className="container hero-editorial-grid">
            <div className="hero-copy-col">
              <p className="hero-script-kicker">Handcrafted Cold Blends</p>
              <h1 className="hero-poster-h1">PERSONALISED</h1>
              <p className="hero-lead">{activeHeroDrink.description}</p>

              <div className="hero-price-line">
                <span className="hero-price-value">
                  ${activeHeroDrink.price.toFixed(2)}
                </span>
                <span className="hero-price-meta">
                  {activeHeroDrink.name} · {activeHeroDrink.size} · {activeHeroDrink.calories}
                </span>
              </div>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="btn btn-sage"
                  onClick={() => addMenuItem(activeHeroDrink)}
                >
                  Order {activeHeroDrink.shortName}
                </button>
                <a href="#craft" className="btn btn-outline-light">
                  Customize Your Cup
                </a>
              </div>

              <div
                className="hero-switcher"
                role="group"
                aria-label="Preview signature drinks"
              >
                {heroDrinks.map((drink) => {
                  const isActive = drink.id === activeHeroDrink.id
                  return (
                    <button
                      key={drink.id}
                      type="button"
                      className={`hero-switch-pill${isActive ? ' is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => setHeroDrinkId(drink.id)}
                    >
                      {drink.shortName}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="hero-photo-stage">
              <div className="hero-photo-frame">
                <img
                  src={activeHeroDrink.image}
                  alt={activeHeroDrink.imageAlt}
                  width={420}
                  height={560}
                  fetchPriority="high"
                  className="hero-photo-img"
                />
                <div className="editorial-stamp" aria-hidden="true">
                  <span className="editorial-stamp-top">BLENDED</span>
                  <span className="editorial-stamp-main">16 OZ</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TICKER STRIP WITH PAUSE CONTROL (R-39) */}
        <div className="ticker-strip" aria-label="Menu highlights ticker">
          <div className="ticker-viewport">
            <div className={`ticker-track${tickerPaused ? ' is-paused' : ''}`}>
              {Array.from({ length: 8 }).map((_, idx) => (
                <span key={idx}>
                  HANDCRAFTED FRAPPUCCINO · OAT &amp; ALMOND MILK AVAILABLE · SMALL-BATCH ROAST · PICKUP IN STORE
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="ticker-pause-btn"
            aria-label={tickerPaused ? 'Resume ticker motion' : 'Pause ticker motion'}
            onClick={() => setTickerPaused((prev) => !prev)}
          >
            {tickerPaused ? (
              <>
                <PlayIcon width={12} height={12} />
                <span>Play</span>
              </>
            ) : (
              <>
                <PauseIcon width={12} height={12} />
                <span>Pause</span>
              </>
            )}
          </button>
        </div>

        {/* SECTION 2: SIGNATURE MENU ON MINT-PAPER */}
        <section id="menu" className="paper-band menu-section" aria-labelledby="menu-heading">
          <div className="container">
            <div className="editorial-header">
              <h2 id="menu-heading" className="editorial-title">
                SIGNATURE MENU
              </h2>
              <p className="editorial-script-sub">Crafted to Order</p>
            </div>

            <div className="filter-pill-row" role="tablist" aria-label="Filter menu by category">
              {CATEGORIES.map((category) => {
                const isActive = category.id === activeCategory
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`filter-pill${isActive ? ' is-active' : ''}`}
                    onClick={() => handleCategoryChange(category.id)}
                  >
                    {category.label}
                  </button>
                )
              })}
            </div>

            <div className="menu-search-bar">
              <label htmlFor="menu-search" className="menu-search-label">
                Search menu
              </label>
              <input
                id="menu-search"
                type="search"
                className="menu-search-input"
                placeholder="Mocha, caramel, croissant, tumbler..."
                value={menuQuery}
                onChange={(e) => setMenuQuery(e.target.value)}
              />
            </div>

            {menuLoading ? (
              <div className="state-panel" role="status" aria-live="polite">
                <h3>Loading menu shelf...</h3>
                <p>Refreshing handcrafted drinks and pairings.</p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="state-panel" role="status">
                <h3>No items match &ldquo;{menuQuery}&rdquo;</h3>
                <p>Clear the search input or switch category tabs to view all items.</p>
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() => {
                    setMenuQuery('')
                    setActiveCategory('all')
                  }}
                >
                  Reset Menu Filter
                </button>
              </div>
            ) : (
              <div className="menu-grid">
                {filteredItems.map((item) => (
                  <article key={item.id} className="editorial-card">
                    <span className="card-price-tag">${item.price.toFixed(2)}</span>
                    <div className="card-media">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        width={320}
                        height={240}
                      />
                    </div>
                    <h3 className="card-title">{item.shortName}</h3>
                    <p className="card-desc">{item.description}</p>
                    <ul className="card-spec-list">
                      {item.specs.map((spec) => (
                        <li key={spec.label} className="card-spec-chip">
                          {spec.value}
                        </li>
                      ))}
                    </ul>
                    <div className="card-footer-action">
                      <button
                        type="button"
                        className="btn btn-dark"
                        style={{ width: '100%' }}
                        onClick={() => addMenuItem(item)}
                      >
                        Add to Bag
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: FOLDED-CORNER CRAFT SPREAD + LIVE CUP CUSTOMIZER */}
        <section id="craft" className="paper-band craft-section" aria-labelledby="craft-heading">
          <div className="container">
            <div className="editorial-header">
              <h2 id="craft-heading" className="editorial-title">
                BUILD YOUR CUP
              </h2>
              <p className="editorial-script-sub">Freshly Blended in Minutes</p>
            </div>

            <div className="craft-spread">
              <div className="craft-cards-col">
                <article className="folded-card">
                  <p className="folded-card-script">Dark Pine Roast</p>
                  <p className="folded-card-text">
                    Every iced Frappuccino starts with espresso roasted for cocoa
                    sweetness and clean body, chilled quickly so ice dilution never
                    flattens the aroma.
                  </p>
                </article>

                <article className="folded-card">
                  <p className="folded-card-script">Micro-Ice Texture</p>
                  <p className="folded-card-text">
                    Milk, syrup, and crushed ice are pulsed to an even velvet pour,
                    then finished with cold foam or whipped cream right before pickup.
                  </p>
                </article>
              </div>

              <div className="customizer-panel" aria-label="Live cup customizer">
                <h3 className="customizer-title">CUSTOMIZE YOUR BLEND</h3>

                <div>
                  <p className="customizer-group-label">1. Base Drink</p>
                  <div className="option-chip-row">
                    {heroDrinks.map((drink) => (
                      <button
                        key={drink.id}
                        type="button"
                        className={`option-chip${customBaseId === drink.id ? ' is-active' : ''}`}
                        aria-pressed={customBaseId === drink.id}
                        onClick={() => setCustomBaseId(drink.id)}
                      >
                        {drink.shortName}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="customizer-group-label">2. Milk Choice</p>
                  <div className="option-chip-row">
                    {MILK_OPTIONS.map((milk) => (
                      <button
                        key={milk.id}
                        type="button"
                        className={`option-chip${customMilkId === milk.id ? ' is-active' : ''}`}
                        aria-pressed={customMilkId === milk.id}
                        onClick={() => setCustomMilkId(milk.id)}
                      >
                        {milk.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="customizer-group-label">3. Sweetness &amp; Topping</p>
                  <div className="option-chip-row" style={{ marginBottom: 8 }}>
                    {SWEETNESS_OPTIONS.map((level) => (
                      <button
                        key={level}
                        type="button"
                        className={`option-chip${customSweetness === level ? ' is-active' : ''}`}
                        aria-pressed={customSweetness === level}
                        onClick={() => setCustomSweetness(level)}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                  <div className="option-chip-row">
                    {TOPPING_OPTIONS.map((top) => (
                      <button
                        key={top.id}
                        type="button"
                        className={`option-chip${customToppingId === top.id ? ' is-active' : ''}`}
                        aria-pressed={customToppingId === top.id}
                        onClick={() => setCustomToppingId(top.id)}
                      >
                        {top.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="customizer-summary">
                  <div>
                    <span className="customizer-summary-price">
                      ${customPrice.toFixed(2)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sage"
                    onClick={addCustomCup}
                  >
                    Add Custom Cup to Bag
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: PERFORATED TICKET CAFE PASSES (2 ASYMMETRIC TICKETS) */}
        <section id="passes" className="forest-band passes-section" aria-labelledby="passes-heading">
          <div className="container">
            <div className="editorial-header">
              <p className="editorial-script-sub">Choose the Pass</p>
              <h2 id="passes-heading" className="editorial-title">
                THAT FITS YOUR ROUTINE
              </h2>
            </div>

            <div className="tickets-grid">
              {CAFE_PASSES.map((pass) => {
                const isLight = pass.theme === 'light'
                return (
                  <article
                    key={pass.id}
                    className={`ticket-card ${isLight ? 'ticket-light' : 'ticket-dark'}`}
                  >
                    <div>
                      <h3 className="ticket-name">{pass.name}</h3>
                      <p className="ticket-tagline">{pass.tagline}</p>
                    </div>

                    <hr className="ticket-divider" />

                    <ul className="ticket-perks">
                      {pass.perks.map((perk) => (
                        <li key={perk} className="ticket-perk-item">
                          <span className="ticket-dot" aria-hidden="true" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="ticket-price-row">
                      <span className="ticket-price">${pass.price}</span>
                      <span className="ticket-cadence">{pass.cadence}</span>
                    </div>

                    <button
                      type="button"
                      className={`btn ${isLight ? 'btn-dark' : 'btn-sage'}`}
                      onClick={() => addPassToBag(pass)}
                    >
                      {pass.ctaLabel}
                    </button>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        {/* SECTION 5: RADIAL EDITORIAL CENTERPIECE */}
        <section className="paper-band difference-section" aria-labelledby="difference-heading">
          <div className="container">
            <div className="editorial-header">
              <h2 id="difference-heading" className="editorial-title">
                WHAT MAKES OUR
              </h2>
              <p className="editorial-script-sub">Pour Different?</p>
            </div>

            <div className="radial-showcase">
              <div className="pillar-col">
                {leftPillars.map((pillar) => (
                  <article key={pillar.id} className="pillar-card">
                    <h3 className="pillar-title">{pillar.title}</h3>
                    <p className="pillar-detail">{pillar.detail}</p>
                  </article>
                ))}
              </div>

              <div className="radial-center-wrap">
                <div className="radial-ring" aria-hidden="true" />
                <div className="radial-center-photo">
                  <img
                    src="/images/mocha-frapp.jpg"
                    alt="Handcrafted Mocha Frappuccino centerpiece"
                    width={248}
                    height={248}
                  />
                </div>
              </div>

              <div className="pillar-col">
                {rightPillars.map((pillar) => (
                  <article key={pillar.id} className="pillar-card">
                    <h3 className="pillar-title">{pillar.title}</h3>
                    <p className="pillar-detail">{pillar.detail}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: NEIGHBORHOOD BRANCHES */}
        <section id="branches" className="branches-section" aria-labelledby="branches-heading">
          <div className="container">
            <div className="editorial-header">
              <h2 id="branches-heading" className="editorial-title" style={{ color: '#FFFDEE' }}>
                OUR BRANCHES
              </h2>
              <p className="editorial-script-sub" style={{ color: '#E3EF26' }}>
                Visit a Neighborhood Bar
              </p>
            </div>

            <div className="branches-grid">
              {visibleBranches.map((branch) => (
                <article key={branch.id} className="branch-card">
                  <MapThumbnailSvg className="branch-map" />
                  <div>
                    <h3 className="branch-city">
                      {branch.city} · {branch.district}
                    </h3>
                    <p className="branch-address">{branch.address}</p>
                    <p className="branch-hours">{branch.hours}</p>
                    <button
                      type="button"
                      className="btn btn-outline-light"
                      style={{ minHeight: 38, padding: '6px 14px', fontSize: '0.8rem' }}
                      onClick={() => setSelectedBranch(branch)}
                    >
                      Branch Details
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <div className="branches-more-wrap">
              <button
                type="button"
                className="btn btn-sage"
                onClick={() => setShowAllBranches((prev) => !prev)}
              >
                {showAllBranches ? 'Show Fewer Branches' : 'Show All 6 Branches'}
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 7: CONTACT & THANK YOU */}
        <section id="contact" className="paper-band contact-section" aria-labelledby="contact-heading">
          <div className="container contact-grid">
            <div className="contact-card">
              <h2 id="contact-heading" className="contact-heading">
                CONTACT OUR ROASTERY
              </h2>

              <form onSubmit={handleContactSubmit} noValidate>
                {contactError && (
                  <p className="form-error" role="alert">
                    {contactError}
                  </p>
                )}

                <div className="form-field">
                  <label htmlFor="contact-name" className="form-label">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    className="form-input"
                    placeholder="Your full name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-email" className="form-label">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-note" className="form-label">
                    Message (optional)
                  </label>
                  <textarea
                    id="contact-note"
                    className="form-input form-textarea"
                    placeholder="Ask about group orders, oat milk blends, or branch hours"
                    value={contactNote}
                    onChange={(e) => setContactNote(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-dark"
                  disabled={contactStatus === 'submitting'}
                >
                  {contactStatus === 'submitting' ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>

            <div className="thankyou-card" aria-live="polite">
              <div>
                <p className="folded-card-script">Freshly Brewed Support</p>
                <h3 className="thankyou-title">
                  {contactStatus === 'sent'
                    ? `THANK YOU, ${submittedSender.toUpperCase()}!`
                    : 'THANK YOU!'}
                </h3>
                <p className="thankyou-copy">
                  {contactStatus === 'sent'
                    ? 'Your note is in our inbox. Our barista support team will follow up by email within one business day.'
                    : 'Questions about seasonal Frappuccino blends, whole-bean roasts, or local cafe hours? Drop us a line and we will get back to you.'}
                </p>
              </div>

              <div>
                {contactStatus === 'sent' ? (
                  <button
                    type="button"
                    className="btn btn-sage"
                    onClick={() => setContactStatus('idle')}
                  >
                    Send Another Note
                  </button>
                ) : (
                  <a href="#home" className="btn btn-sage">
                    Back to Top
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <a href="#home" className="brand-link">
                <BrandEmblem className="brand-emblem" />
                <span>STARBUCKS</span>
              </a>
              <p className="footer-blurb">
                Editorial coffee storefront pairing handcrafted Frappuccino blends
                and whole-bean roasts with your 6-tone forest and mint palette.
              </p>
            </div>

            <div>
              <h2 className="subscribe-heading">SEASONAL ROAST UPDATES</h2>
              <form className="subscribe-form" onSubmit={handleSubscribe} noValidate>
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address for newsletter
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  className="subscribe-input"
                  placeholder="Enter your email"
                  value={subEmail}
                  onChange={(e) => setSubEmail(e.target.value)}
                />
                <button type="submit" className="btn btn-sage">
                  Subscribe
                </button>
              </form>
              {subMessage && (
                <p className="subscribe-status" role="status">
                  {subMessage}
                </p>
              )}
            </div>
          </div>

          <div className="footer-bottom">
            <span>Demo coffee storefront built with React &amp; TypeScript.</span>
            <span>Palette: #06231D · #0C342C · #076653 · #E3EF26 · #E2FBCE · #FFFDEE</span>
          </div>
        </div>
      </footer>

      {/* SHOPPING BAG DRAWER */}
      {cartOpen && (
        <div
          className="overlay-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bag-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false)
          }}
        >
          <div className="drawer-panel">
            <div className="dialog-head">
              <h2 id="bag-dialog-title" className="dialog-title">
                Your Bag ({cartCount})
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close shopping bag"
                onClick={() => setCartOpen(false)}
              >
                <CloseIcon width={18} height={18} />
              </button>
            </div>

            {checkoutState === 'done' ? (
              <div className="state-panel" role="status">
                <h3>Demo Order Confirmed</h3>
                <p>
                  Reference <strong>{lastOrderRef}</strong> has been queued for
                  pickup. No real charge was made.
                </p>
                <button
                  type="button"
                  className="btn btn-sage"
                  onClick={() => {
                    setCheckoutState('idle')
                    setCartOpen(false)
                  }}
                >
                  Continue Browsing
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="state-panel">
                <h3>Your bag is empty</h3>
                <p>
                  Add a Frappuccino, custom cup, or cafe pass to start a demo
                  order.
                </p>
                <a
                  href="#menu"
                  className="btn btn-sage"
                  onClick={() => setCartOpen(false)}
                >
                  Go to Menu
                </a>
              </div>
            ) : (
              <>
                <ul className="cart-list">
                  {cart.map((entry) => (
                    <li key={entry.id} className="cart-item">
                      <img
                        src={entry.image}
                        alt={entry.imageAlt}
                        width={64}
                        height={64}
                        className="cart-item-img"
                      />
                      <div>
                        <p style={{ fontWeight: 700 }}>{entry.name}</p>
                        <p style={{ fontSize: '0.82rem', color: '#E2FBCE' }}>
                          {entry.subtitle} · ${entry.price.toFixed(2)}
                        </p>
                        <div className="cart-qty-row">
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label={`Decrease quantity of ${entry.name}`}
                            onClick={() => updateQuantity(entry.id, -1)}
                          >
                            -
                          </button>
                          <span>{entry.quantity}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label={`Increase quantity of ${entry.name}`}
                            onClick={() => updateQuantity(entry.id, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="cart-summary">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>${cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Estimated Tax (8%)</span>
                    <span>${cartTax.toFixed(2)}</span>
                  </div>
                  <div className="summary-row summary-total">
                    <span>Total</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sage"
                    disabled={checkoutState === 'submitting'}
                    onClick={handleCheckout}
                  >
                    {checkoutState === 'submitting'
                      ? 'Placing Order...'
                      : 'Place Demo Order'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MEMBER ACCOUNT MODAL */}
      {accountOpen && (
        <div
          className="overlay-backdrop overlay-backdrop-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAccountOpen(false)
          }}
        >
          <div className="modal-panel">
            <div className="dialog-head">
              <h2 id="account-dialog-title" className="dialog-title">
                Member Account
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close member account dialog"
                onClick={() => setAccountOpen(false)}
              >
                <CloseIcon width={18} height={18} />
              </button>
            </div>

            {signedInEmail ? (
              <div style={{ marginTop: 18 }}>
                <p style={{ marginBottom: 16 }}>
                  Signed in as <strong>{signedInEmail}</strong>. Your bag and
                  custom drink choices stay ready for this session.
                </p>
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={() => setSignedInEmail('')}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleMemberSubmit}
                noValidate
                style={{ marginTop: 18 }}
              >
                {memberError && (
                  <p className="form-error" role="alert">
                    {memberError}
                  </p>
                )}
                <div className="form-field">
                  <label
                    htmlFor="member-email"
                    className="form-label"
                    style={{ color: '#FFFDEE' }}
                  >
                    Email address
                  </label>
                  <input
                    id="member-email"
                    type="email"
                    className="form-input"
                    placeholder="member@example.com"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-sage">
                  Sign In to Demo Account
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* BRANCH DETAIL MODAL */}
      {selectedBranch && (
        <div
          className="overlay-backdrop overlay-backdrop-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="branch-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedBranch(null)
          }}
        >
          <div className="modal-panel">
            <div className="dialog-head">
              <h2 id="branch-dialog-title" className="dialog-title">
                {selectedBranch.city} · {selectedBranch.district}
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close branch details dialog"
                onClick={() => setSelectedBranch(null)}
              >
                <CloseIcon width={18} height={18} />
              </button>
            </div>

            <div style={{ marginTop: 18 }}>
              <p className="branch-address">{selectedBranch.address}</p>
              <p className="branch-hours">Hours: {selectedBranch.hours}</p>
              <p className="branch-hours">Phone: {selectedBranch.phone}</p>

              <ul className="branch-tag-list">
                {selectedBranch.features.map((feat) => (
                  <li key={feat} className="branch-tag">
                    {feat}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className="btn btn-sage"
                onClick={() => copyBranchAddress(selectedBranch)}
              >
                {copiedBranchId === selectedBranch.id
                  ? 'Address Copied'
                  : 'Copy Street Address'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
