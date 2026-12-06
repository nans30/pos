import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
  type PointerEvent,
} from 'react'
import {
  BRANCHES,
  CAFE_PASSES,
  CATEGORIES,
  MENU_ITEMS,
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
  MoonIcon,
  SearchIcon,
  SunIcon,
  UserIcon,
} from './components/Icons'
import { BranchOsmMap } from './components/BranchOsmMap'
import {
  createOrder,
  fetchBranches,
  fetchMenu,
  fetchOrders,
  updateOrderStatus,
  type LiveMenuItem,
  type OrderStatus,
  type PaymentMethod,
  type PosOrder,
} from './lib/api'

const HeroCup3D = lazy(() => import('./components/HeroCup3D'))

interface CartEntry {
  id: string
  menuItemId?: string
  name: string
  subtitle: string
  price: number
  image: string
  imageAlt: string
  quantity: number
}

const NAV_LINKS = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'posters', label: 'Featured', href: '#posters' },
  { id: 'menu', label: 'Menu', href: '#menu' },
  { id: 'craft', label: 'Craft', href: '#craft' },
  { id: 'branches', label: 'Location', href: '#branches' },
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
  const [catalogItems, setCatalogItems] = useState<LiveMenuItem[]>(MENU_ITEMS)
  const [liveBranches, setLiveBranches] = useState<BranchLocation[]>(BRANCHES)
  const [posConnected, setPosConnected] = useState<boolean>(false)
  const [posOrders, setPosOrders] = useState<PosOrder[]>([])
  const [posSummary, setPosSummary] = useState<{
    totalOrders: number
    totalRevenue: number
  }>({ totalOrders: 0, totalRevenue: 0 })
  const [drawerTab, setDrawerTab] = useState<'bag' | 'orders'>('bag')
  const [customerName, setCustomerName] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [pickupBranchId, setPickupBranchId] = useState<string>(BRANCHES[0].id)
  const [checkoutError, setCheckoutError] = useState<string>('')
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null)

  const heroDrinks = useMemo(
    () => catalogItems.filter((item) => item.category === 'drinks' && !item.menuOnly),
    [catalogItems]
  )

  useEffect(() => {
    let active = true
    async function loadPosData() {
      try {
        const [items, branchRows, orderData] = await Promise.all([
          fetchMenu(),
          fetchBranches(),
          fetchOrders(),
        ])
        if (!active) return
        if (items.length > 0) setCatalogItems(items)
        if (branchRows.length > 0) setLiveBranches(branchRows)
        setPosOrders(orderData.orders)
        setPosSummary(orderData.summary)
        setPosConnected(true)
      } catch {
        if (!active) return
        setPosConnected(false)
      }
    }
    void loadPosData()
    return () => {
      active = false
    }
  }, [])

  const [activeNav, setActiveNav] = useState<string>('about')
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false)
  const [scrolled, setScrolled] = useState<boolean>(false)
  const [phoneCopied, setPhoneCopied] = useState<boolean>(false)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('starbuck-theme')
      if (saved === 'light' || saved === 'dark') return saved
    }
    return 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('starbuck-theme', theme)
  }, [theme])

  // Hero state
  const [heroDrinkId, setHeroDrinkId] = useState<string>(heroDrinks[0].id)
  const [heroTilt, setHeroTilt] = useState<{ rx: number; ry: number; sx: number }>({
    rx: 0,
    ry: 0,
    sx: 0,
  })
  const activeHeroDrink =
    heroDrinks.find((d) => d.id === heroDrinkId) ?? heroDrinks[0]

  function handleHeroCupMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / rect.width - 0.5
    const ny = (event.clientY - rect.top) / rect.height - 0.5
    setHeroTilt({
      rx: Number((-ny * 14).toFixed(2)),
      ry: Number((nx * 18).toFixed(2)),
      sx: Number((-nx * 22).toFixed(1)),
    })
  }

  function handleHeroCupLeave() {
    setHeroTilt({ rx: 0, ry: 0, sx: 0 })
  }

  // Menu filter state (includes loading & empty states for R-27)
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('all')
  const [menuQuery, setMenuQuery] = useState<string>('')
  const [menuLoading, setMenuLoading] = useState<boolean>(false)

  const filteredItems = useMemo(() => {
    const query = menuQuery.trim().toLowerCase()
    return catalogItems.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false
      if (!query) return true
      return (
        item.name.toLowerCase().includes(query) ||
        item.shortName.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      )
    })
  }, [activeCategory, catalogItems, menuQuery])

  // Live 3D Cup Customizer state
  const [customBaseId, setCustomBaseId] = useState<string>(heroDrinks[0].id)
  const [customMilkId, setCustomMilkId] = useState<string>('oat')
  const [customSweetness, setCustomSweetness] = useState<string>('Half Sweet')
  const [customToppingId, setCustomToppingId] = useState<string>('whip')
  const [customPulse, setCustomPulse] = useState<number>(0)
  const [customToast, setCustomToast] = useState<string>('')

  function triggerCustomFeedback(label: string) {
    setCustomPulse((prev) => prev + 1)
    setCustomToast(label)
  }

  const customBase =
    heroDrinks.find((d) => d.id === customBaseId) ?? heroDrinks[0]
  const customMilk =
    MILK_OPTIONS.find((m) => m.id === customMilkId) ?? MILK_OPTIONS[0]
  const customTopping =
    TOPPING_OPTIONS.find((t) => t.id === customToppingId) ?? TOPPING_OPTIONS[0]
  const customPrice = customBase.price + customMilk.extra + customTopping.extra

  const flavorMeters = useMemo(() => {
    const body =
      customBase.id === 'hazelnut-brew'
        ? 90
        : customBase.id === 'mocha-frapp'
          ? 82
          : customBase.id === 'caramel-latte'
            ? 70
            : 45
    const sweet =
      customSweetness === 'Standard Syrup'
        ? 88
        : customSweetness === 'Half Sweet'
          ? 56
          : 22
    const creamy =
      (customMilk.id === 'whole' ? 56 : customMilk.id === 'oat' ? 48 : 38) +
      (customTopping.id === 'whip' ? 38 : customTopping.id === 'foam' ? 32 : 8)
    return { body, sweet, creamy: Math.min(100, creamy) }
  }, [customBase.id, customMilk.id, customSweetness, customTopping.id])

  // Branches state
  const [showAllBranches, setShowAllBranches] = useState<boolean>(false)
  const [selectedBranch, setSelectedBranch] = useState<BranchLocation | null>(null)
  const [copiedBranchId, setCopiedBranchId] = useState<string | null>(null)
  const visibleBranches = showAllBranches ? liveBranches : liveBranches.slice(0, 4)

  // Cart drawer state
  const [cart, setCart] = useState<CartEntry[]>([])
  const [cartOpen, setCartOpen] = useState<boolean>(false)
  const [bagPulse, setBagPulse] = useState<boolean>(false)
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

  // Topbar scroll-spy
  useEffect(() => {
    function handleScroll() {
      const y = window.scrollY
      setScrolled(y > 36)

      const sectionIds = ['about', 'posters', 'menu', 'craft', 'branches']
      let current = 'about'
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 140) {
          current = id
        }
      }
      setActiveNav(current)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Purposeful one-shot scroll reveal (R-19, respects prefers-reduced-motion)
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (nodes.length === 0) return

    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      nodes.forEach((node) => node.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0)
  const cartSubtotal = cart.reduce(
    (sum, entry) => sum + entry.price * entry.quantity,
    0
  )
  const cartTax = cartSubtotal * 0.08875
  const cartTotal = cartSubtotal + cartTax

  function addEntryToCart(entry: Omit<CartEntry, 'quantity'>) {
    setCheckoutState('idle')
    setCheckoutError('')
    setDrawerTab('bag')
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
    setBagPulse(true)
    window.setTimeout(() => setBagPulse(false), 360)
    setCartOpen(true)
  }

  function addMenuItem(item: MenuItem) {
    addEntryToCart({
      id: item.id,
      menuItemId: item.id,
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
      menuItemId: customBase.id,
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
      image: '/images/menu/frappe-chocolate.png',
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

  async function refreshPosState() {
    try {
      const [items, orderData] = await Promise.all([fetchMenu(), fetchOrders()])
      if (items.length > 0) setCatalogItems(items)
      setPosOrders(orderData.orders)
      setPosSummary(orderData.summary)
      setPosConnected(true)
    } catch {
      setPosConnected(false)
    }
  }

  async function handleCheckout() {
    if (cart.length === 0) return
    setCheckoutState('submitting')
    setCheckoutError('')

    try {
      const order = await createOrder({
        customerName: customerName.trim() || signedInEmail || 'Walk-in Guest',
        branchId: pickupBranchId,
        paymentMethod,
        items: cart.map((entry) => ({
          menuItemId: entry.menuItemId,
          name: entry.name,
          unitPrice: entry.price,
          quantity: entry.quantity,
          customization: entry.subtitle,
        })),
      })
      setLastOrderRef(order.orderCode)
      setCart([])
      setCheckoutState('done')
      await refreshPosState()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach Hono POS API.'
      setCheckoutError(message)
      setCheckoutState('idle')
    }
  }

  async function handleAdvanceStatus(order: PosOrder) {
    const nextMap: Record<OrderStatus, OrderStatus | null> = {
      pending: 'preparing',
      preparing: 'ready',
      ready: 'completed',
      completed: null,
      cancelled: null,
    }
    const next = nextMap[order.status]
    if (!next) return
    setUpdatingOrderId(order.id)
    try {
      await updateOrderStatus(order.id, next)
      await refreshPosState()
    } finally {
      setUpdatingOrderId(null)
    }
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

  async function copyHotline() {
    try {
      await navigator.clipboard.writeText('(212) 555-0148')
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setPhoneCopied(true)
    window.setTimeout(() => setPhoneCopied(false), 1800)
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container header-inner">
          <div className="header-left">
            <a
              href="#home"
              className="brand-link"
              onClick={() => setActiveNav('about')}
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
                  aria-current={activeNav === link.id ? 'true' : undefined}
                  onClick={() => setActiveNav(link.id)}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className={`header-phone-btn${phoneCopied ? ' is-copied' : ''}`}
              aria-label="Copy cafe phone number"
              onClick={copyHotline}
            >
              {phoneCopied ? 'Number Copied' : '(212) 555-0148'}
            </button>

            <button
              type="button"
              className="theme-toggle-btn"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={theme === 'light'}
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? (
                <>
                  <SunIcon width={18} height={18} />
                  <span className="theme-toggle-label">Light</span>
                </>
              ) : (
                <>
                  <MoonIcon width={18} height={18} />
                  <span className="theme-toggle-label">Dark</span>
                </>
              )}
            </button>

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
              className={`icon-btn icon-btn-accent${bagPulse ? ' is-pulsing' : ''}`}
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
        {/* SECTION 1: STACKED POSTER HERO */}
        <section id="home" className="poster-hero">
          <div className="container poster-hero-grid">
            <div className="hero-headline-block">
              <h1 className="hero-stacked-h1">
                COLD BREW
                <br />
                DELIVERED
                <br />
                <span className="hero-stacked-accent">TO YOUR DOOR</span>
              </h1>

              <div className="hero-price-meta">
                <span className="hero-price-num">
                  ${activeHeroDrink.price.toFixed(2)}
                </span>
                <span className="hero-drink-label">
                  {activeHeroDrink.name} · {activeHeroDrink.size}
                </span>
              </div>

              <div
                className="hero-pill-switcher"
                role="group"
                aria-label="Choose featured Frappuccino"
              >
                {heroDrinks.map((drink) => {
                  const isActive = drink.id === activeHeroDrink.id
                  return (
                    <button
                      key={drink.id}
                      type="button"
                      className={`hero-pill-btn${isActive ? ' is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => setHeroDrinkId(drink.id)}
                    >
                      {drink.shortName}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="hero-center-stage">
              <div
                className="hero-cup-card hero-cup-stage hero-cup-25d"
                onPointerMove={handleHeroCupMove}
                onPointerLeave={handleHeroCupLeave}
                style={
                  {
                    '--rx': `${heroTilt.rx}deg`,
                    '--ry': `${heroTilt.ry}deg`,
                    '--sx': `${heroTilt.sx}px`,
                  } as CSSProperties
                }
              >
                <div className="hero-cup-25d-inner">
                  <div className="hero-cup-backdrop-glow" aria-hidden="true" />
                  <div className="hero-cup-shadow" aria-hidden="true" />
                  <img
                    key={activeHeroDrink.id}
                    src={`/images/hero/${activeHeroDrink.id}.png`}
                    alt={activeHeroDrink.imageAlt}
                    width={340}
                    height={440}
                    fetchPriority="high"
                    className="hero-cup-img hero-cup-popout hero-cup-swap"
                  />
                </div>
              </div>

              <button
                type="button"
                className="quick-order-circle"
                onClick={() => addMenuItem(activeHeroDrink)}
              >
                Quick Order
              </button>
            </div>

            <div className="hero-right-col">
              <p className="hero-side-blurb">{activeHeroDrink.description}</p>

              <div className="hero-tag-row">
                <span className="hero-tag-chip">Fresh</span>
                <span className="hero-tag-chip">Roasted</span>
                <span className="hero-tag-chip">Chilled</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: STARBUCKS CRAFT MANIFESTO BAND */}
        <section
          id="about"
          className="manifesto-band"
          aria-labelledby="manifesto-heading"
        >
          <svg
            className="manifesto-vector-bg"
            viewBox="0 0 1440 460"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {/* Organic sweeping wave ribbons (Mr. Brewster / Santai editorial style) */}
            <path
              d="M-40 96 C 64 52, 148 164, 244 102 C 318 54, 342 -12, 412 -20"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M-30 398 C 92 332, 168 448, 294 374 C 362 334, 396 420, 472 478"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M1480 84 C 1368 42, 1296 154, 1192 98 C 1118 58, 1084 -10, 1018 -24"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M1476 382 C 1358 318, 1272 444, 1146 376 C 1074 338, 1036 422, 962 480"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            {/* Left editorial monoline illustration: gooseneck kettle pouring into cup */}
            <g
              transform="translate(76, 134)"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Kettle body & spout */}
              <path d="M18 32 C 18 14, 58 14, 62 34 L 70 64 C 72 72, 20 74, 18 64 Z" />
              <path d="M22 28 C 2 28, -2 54, 18 58" />
              <path d="M62 42 C 82 40, 96 30, 106 18" />
              <path d="M32 16 C 36 8, 46 8, 50 16" />
              {/* Wavy coffee pour stream */}
              <path d="M108 24 C 122 46, 98 68, 112 92 C 122 108, 104 126, 108 142" />
              {/* Cup & saucer */}
              <path d="M74 146 L 140 146 L 132 192 C 130 202, 84 202, 82 192 Z" />
              <path d="M138 156 C 158 156, 158 182, 134 182" />
              <ellipse cx="107" cy="204" rx="48" ry="10" />
            </g>

            {/* Right editorial monoline illustration: steaming artisan mug + aroma swirls */}
            <g
              transform="translate(1206, 146)"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Steam curls */}
              <path d="M44 48 C 34 30, 58 20, 46 2" />
              <path d="M72 44 C 62 24, 86 16, 74 -4" />
              <path d="M100 50 C 90 32, 112 22, 102 6" />
              {/* Tall cafe mug */}
              <path d="M24 66 L 122 66 L 112 168 C 110 182, 36 182, 34 168 Z" />
              <path d="M120 84 C 150 84, 150 132, 116 134" />
              <path d="M38 106 C 60 94, 86 118, 108 104" />
              {/* Saucer */}
              <path d="M10 182 C 42 196, 104 196, 136 182" />
            </g>

            {/* Floating monoline coffee beans & organic swirl accents */}
            <g
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Bean 1 (top-left inner) */}
              <g transform="translate(306, 68) rotate(-24)">
                <ellipse cx="0" cy="0" rx="15" ry="22" />
                <path d="M-2 -18 C 6 -6, -6 6, 2 18" />
              </g>
              {/* Bean 2 (bottom-left inner) */}
              <g transform="translate(364, 344) rotate(32)">
                <ellipse cx="0" cy="0" rx="13" ry="19" />
                <path d="M-2 -15 C 5 -5, -5 5, 2 15" />
              </g>
              {/* Bean 3 (top-right inner) */}
              <g transform="translate(1118, 76) rotate(28)">
                <ellipse cx="0" cy="0" rx="15" ry="22" />
                <path d="M-2 -18 C 6 -6, -6 6, 2 18" />
              </g>
              {/* Bean 4 (bottom-right inner) */}
              <g transform="translate(1078, 346) rotate(-36)">
                <ellipse cx="0" cy="0" rx="13" ry="19" />
                <path d="M-2 -15 C 5 -5, -5 5, 2 15" />
              </g>
              {/* Small playful spiral doodles */}
              <path d="M442 122 C 454 114, 462 128, 450 134 C 440 138, 434 126, 444 120" />
              <path d="M998 118 C 1010 110, 1018 124, 1006 130 C 996 134, 990 122, 1000 116" />
              <path d="M242 268 C 254 260, 262 274, 250 280 C 240 284, 234 272, 244 266" />
              <path d="M1174 282 C 1186 274, 1194 288, 1182 294 C 1172 298, 1166 286, 1176 280" />
            </g>
          </svg>
          <div className="container manifesto-inner reveal" data-reveal>
            <button
              type="button"
              className="manifesto-thumb manifesto-thumb-left"
              aria-label="Preview Caramel Latte in hero"
              onClick={() => {
                setHeroDrinkId('caramel-latte')
                window.location.hash = '#home'
              }}
            >
              <img
                src="/images/menu/frappe-caramel-choc.png"
                alt="Caramel Ribbon Latte studio photo"
                width={152}
                height={188}
              />
            </button>

            <div className="manifesto-copy-wrap">
              <p className="manifesto-script manifesto-script-live">Starbucks Craft</p>
              <h2 id="manifesto-heading" className="manifesto-text manifesto-lines">
                <span className="m-line" style={{ '--d': '0ms' } as CSSProperties}>
                  CRAFTED IN <span className="m-accent">SMALL BATCHES,</span>
                </span>
                <span className="m-line" style={{ '--d': '120ms' } as CSSProperties}>
                  POURED FOR YOUR <span className="m-accent">EVERY DAY.</span>
                </span>
              </h2>

              <div className="manifesto-actions">
                <a href="#menu" className="btn btn-lime manifesto-cta">
                  <span>Explore Full Menu</span>
                </a>
              </div>
            </div>

            <button
              type="button"
              className="manifesto-thumb manifesto-thumb-right"
              aria-label="Preview Hazelnut Cold Brew in hero"
              onClick={() => {
                setHeroDrinkId('hazelnut-brew')
                window.location.hash = '#home'
              }}
            >
              <img
                src="/images/menu/hazelnut-cold-brew.png"
                alt="Hazelnut Cold Brew studio photo"
                width={152}
                height={188}
              />
            </button>
          </div>
        </section>

        {/* SECTION 3: 3-POSTER EDITORIAL TRIO (WITH CLIPPED RECEIPT) */}
        <section id="posters" className="poster-trio-section" aria-labelledby="posters-heading">
          <div className="container">
            <h2 id="posters-heading" className="sr-only">
              Featured Poster Highlights
            </h2>

            <div className="poster-trio-grid">
              {/* Poster 1 */}
              <article className="poster-card poster-card-pour reveal" data-reveal style={{ transitionDelay: '0ms' }}>
                <div>
                  <p className="poster-script-top">Ready to Sip</p>
                  <h3 className="poster-big-title">
                    COLD BREW
                    <br />
                    DELIVERED
                  </h3>
                  <p className="poster-sub-copy">
                    Velvety dark mocha blended over micro-ice and topped to order.
                  </p>
                  <button
                    type="button"
                    className="btn btn-lime"
                    onClick={() => addMenuItem(heroDrinks[0])}
                    style={{ marginBottom: 18 }}
                  >
                    Order Mocha Frapp
                  </button>
                </div>

                <div>
                  <div className="poster-photo-inset poster-real-inset">
                    <img
                      src="/images/menu/frappe-chocolate.png"
                      alt="Mocha Frappuccino Delight real product photo"
                      width={320}
                      height={220}
                    />
                  </div>
                </div>
              </article>

              {/* Poster 2 */}
              <article className="poster-card poster-card-roast reveal" data-reveal style={{ transitionDelay: '90ms' }}>
                <div>
                  <p className="poster-script-top">The</p>
                  <h3 className="poster-big-title">DARK ROAST</h3>
                  <p className="poster-sub-copy">
                    Slow-steeped hazelnut cold brew with sweet cream foam and nut crumble.
                  </p>
                </div>

                <div className="poster-roast-visual">
                  <div className="poster-roast-ring" aria-hidden="true" />
                  <img
                    src="/images/menu/roasted-coffee-beans.png"
                    alt="Freshly roasted dark Arabica coffee beans"
                    width={196}
                    height={196}
                    className="poster-roast-img poster-roast-spin"
                  />
                </div>

                <a href="#craft" className="btn btn-dark">
                  Customize Your Cup
                </a>
              </article>

              {/* Poster 3: Clipped Paper Receipt */}
              <article className="poster-card poster-card-receipt reveal" data-reveal style={{ transitionDelay: '180ms' }}>
                <div className="receipt-clip" aria-hidden="true" />
                <div className="receipt-card">
                  <h3 className="receipt-title">DOUBLE MOCHA</h3>
                  <p className="receipt-desc">
                    Double espresso shot swirled with dark cocoa, chilled oat milk,
                    and whipped cream finish.
                  </p>
                  <div className="receipt-total-row">
                    <span className="receipt-total-label">TOTAL</span>
                    <span className="receipt-total-price">$6.45</span>
                  </div>
                  <div className="receipt-barcode" aria-hidden="true" />
                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={() => addMenuItem(heroDrinks[0])}
                  >
                    Add Receipt Item
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 4: FULL SIGNATURE MENU ON CREAM PAPER */}
        <section id="menu" className="paper-band menu-section" aria-labelledby="menu-heading">
          <div className="container reveal" data-reveal>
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
              <div className="menu-search-field">
                <SearchIcon className="menu-search-icon" width={18} height={18} />
                <input
                  id="menu-search"
                  type="search"
                  className="menu-search-input"
                  placeholder="Mocha, caramel, croissant..."
                  value={menuQuery}
                  onChange={(e) => setMenuQuery(e.target.value)}
                />
                {menuQuery && (
                  <button
                    type="button"
                    className="menu-search-clear"
                    aria-label="Clear search"
                    onClick={() => setMenuQuery('')}
                  >
                    <CloseIcon width={14} height={14} />
                  </button>
                )}
              </div>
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

        {/* SECTION 5: LIVE CUP CUSTOMIZER + 2 CAFE PASSES */}
        <section id="craft" className="forest-band craft-section" aria-labelledby="craft-heading">
          <div className="container reveal" data-reveal>
            <div className="editorial-header">
              <p className="editorial-script-sub">Build Your Routine</p>
              <h2 id="craft-heading" className="editorial-title">
                CUSTOM CUP &amp; PASSES
              </h2>
            </div>

            <div className="craft-grid">
              <div className="customizer-panel" aria-label="Interactive 3D cup customizer">
                <div className="customizer-head-row">
                  <h3 className="customizer-title">CUSTOMIZE YOUR BLEND</h3>
                  <span className="customizer-3d-badge">Interactive 3D</span>
                </div>

                <div className="customizer-body-grid">
                  <div className="cup-preview-box cup-preview-box-3d">
                    {customToast && (
                      <span
                        key={customPulse}
                        className="cup-feedback-toast"
                        role="status"
                        aria-live="polite"
                      >
                        {customToast}
                      </span>
                    )}
                    <Suspense fallback={<span className="cup-preview-specs">Loading 3D...</span>}>
                      <HeroCup3D
                        drinkId={customBase.id}
                        drinkName={customBase.shortName}
                        fallbackImage={customBase.image}
                        theme={theme}
                        toppingId={customTopping.id}
                        pulseKey={customPulse}
                        compact
                      />
                    </Suspense>
                    <div className="cup-preview-caption">
                      <p className="cup-preview-name">{customBase.shortName}</p>
                      <p className="cup-preview-specs">
                        Drag to spin · {customMilk.label.split(' (')[0]} · {customSweetness}
                      </p>
                    </div>
                  </div>

                  <div className="customizer-controls-col">
                    <div>
                      <p className="customizer-group-label">1. Base Drink</p>
                      <div className="option-chip-row">
                        {heroDrinks.map((drink) => (
                          <button
                            key={drink.id}
                            type="button"
                            className={`option-chip${customBaseId === drink.id ? ' is-active' : ''}`}
                            aria-pressed={customBaseId === drink.id}
                            onClick={() => {
                              setCustomBaseId(drink.id)
                              triggerCustomFeedback(`Base: ${drink.shortName}`)
                            }}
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
                            onClick={() => {
                              setCustomMilkId(milk.id)
                              triggerCustomFeedback(`+ ${milk.label.split(' (')[0]}`)
                            }}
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
                            onClick={() => {
                              setCustomSweetness(level)
                              triggerCustomFeedback(level)
                            }}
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
                            onClick={() => {
                              setCustomToppingId(top.id)
                              triggerCustomFeedback(`+ ${top.label.split(' (')[0]}`)
                            }}
                          >
                            {top.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flavor-meters" aria-label="Live taste profile">
                      <div className="flavor-meter-row">
                        <span>Roast Body</span>
                        <div className="flavor-meter-track">
                          <div className="flavor-meter-fill" style={{ width: `${flavorMeters.body}%` }} />
                        </div>
                      </div>
                      <div className="flavor-meter-row">
                        <span>Sweetness</span>
                        <div className="flavor-meter-track">
                          <div className="flavor-meter-fill" style={{ width: `${flavorMeters.sweet}%` }} />
                        </div>
                      </div>
                      <div className="flavor-meter-row">
                        <span>Creaminess</span>
                        <div className="flavor-meter-track">
                          <div className="flavor-meter-fill" style={{ width: `${flavorMeters.creamy}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="customizer-summary">
                  <span key={customPrice} className="customizer-summary-price price-pop">
                    ${customPrice.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    className="btn btn-lime"
                    onClick={addCustomCup}
                  >
                    Add Custom Cup to Bag
                  </button>
                </div>
              </div>

              <div className="passes-stack">
                {CAFE_PASSES.map((pass) => {
                  const isLight = pass.theme === 'light'
                  return (
                    <article
                      key={pass.id}
                      className={`ticket-card ${isLight ? 'ticket-light' : 'ticket-dark'}`}
                    >
                      <div className="ticket-head">
                        <h3 className="ticket-name">{pass.name}</h3>
                        <span className="ticket-price">${pass.price}/mo</span>
                      </div>
                      <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>{pass.tagline}</p>
                      <ul className="ticket-perks">
                        {pass.perks.slice(0, 3).map((perk) => (
                          <li key={perk}>• {perk}</li>
                        ))}
                      </ul>
                      <div>
                        <button
                          type="button"
                          className={`btn ${isLight ? 'btn-dark' : 'btn-lime'}`}
                          onClick={() => addPassToBag(pass)}
                        >
                          {pass.ctaLabel}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: BRANCHES */}
        <section id="branches" className="branches-section" aria-labelledby="branches-heading">
          <div className="container reveal" data-reveal>
            <div className="editorial-header">
              <h2 id="branches-heading" className="editorial-title branches-title">
                OUR BRANCHES
              </h2>
              <p className="editorial-script-sub branches-script">
                Visit a Neighborhood Bar
              </p>
            </div>

            <div className="branches-grid">
              {visibleBranches.map((branch, idx) => {
                const coords = BRANCHES.find((b) => b.id === branch.id)
                const lat = branch.lat ?? coords?.lat ?? 40.7233
                const lng = branch.lng ?? coords?.lng ?? -73.9985
                const cityCode = branch.city.slice(0, 3).toUpperCase()
                return (
                  <article key={branch.id} className="branch-card">
                    <div className="branch-map-frame">
                      <MapThumbnailSvg
                        variant={idx}
                        cityCode={cityCode}
                        className="branch-map"
                      />
                    </div>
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
                        onClick={() => setSelectedBranch({ ...branch, lat, lng })}
                      >
                        Branch Details
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="branches-more-wrap">
              <button
                type="button"
                className="btn btn-lime"
                onClick={() => setShowAllBranches((prev) => !prev)}
              >
                {showAllBranches ? 'Show Fewer Branches' : 'Show All 6 Branches'}
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 7: CONTACT & THANK YOU */}
        <section id="contact" className="paper-band contact-section" aria-labelledby="contact-heading">
          <div className="container contact-grid reveal" data-reveal>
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
                <p className="poster-script-top">Freshly Brewed Support</p>
                <h3 className="thankyou-title">
                  {contactStatus === 'sent'
                    ? `THANK YOU, ${submittedSender.toUpperCase()}!`
                    : 'THANK YOU!'}
                </h3>
                <p>
                  {contactStatus === 'sent'
                    ? 'Your note is in our inbox. Our barista support team will follow up by email within one business day.'
                    : 'Questions about seasonal Frappuccino blends, whole-bean roasts, or local cafe hours? Drop us a line and we will get back to you.'}
                </p>
              </div>

              <div>
                {contactStatus === 'sent' ? (
                  <button
                    type="button"
                    className="btn btn-lime"
                    onClick={() => setContactStatus('idle')}
                  >
                    Send Another Note
                  </button>
                ) : (
                  <a href="#home" className="btn btn-lime">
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
                Bold poster storefront pairing handcrafted Frappuccino blends and
                whole-bean roasts with your citrus-emerald palette.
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
                <button type="submit" className="btn btn-lime">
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
          </div>
        </div>
      </footer>

      {/* SHOPPING BAG & POS DRAWER */}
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
              <div>
                <h2 id="bag-dialog-title" className="dialog-title">
                  POS Register
                </h2>
                <p className="pos-db-status">
                  <span
                    className={`pos-dot ${posConnected ? 'pos-dot-live' : ''}`}
                    aria-hidden="true"
                  />
                  {posConnected
                    ? 'Hono + PostgreSQL Live'
                    : 'Offline Preview Mode'}
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close POS register drawer"
                onClick={() => setCartOpen(false)}
              >
                <CloseIcon width={18} height={18} />
              </button>
            </div>

            <div className="pos-tab-row" role="tablist" aria-label="POS drawer views">
              <button
                type="button"
                role="tab"
                aria-selected={drawerTab === 'bag'}
                className={`pos-tab-btn ${drawerTab === 'bag' ? 'is-active' : ''}`}
                onClick={() => setDrawerTab('bag')}
              >
                Bag ({cartCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={drawerTab === 'orders'}
                className={`pos-tab-btn ${drawerTab === 'orders' ? 'is-active' : ''}`}
                onClick={() => {
                  setDrawerTab('orders')
                  void refreshPosState()
                }}
              >
                Orders ({posOrders.length})
              </button>
            </div>

            {drawerTab === 'orders' ? (
              <div className="pos-orders-wrap">
                <div className="pos-summary-strip">
                  <div>
                    <span className="pos-summary-label">Orders Saved</span>
                    <strong className="pos-summary-value">
                      {posSummary.totalOrders}
                    </strong>
                  </div>
                  <div>
                    <span className="pos-summary-label">POS Revenue</span>
                    <strong className="pos-summary-value">
                      ${posSummary.totalRevenue.toFixed(2)}
                    </strong>
                  </div>
                </div>

                {posOrders.length === 0 ? (
                  <div className="state-panel">
                    <h3>No orders in PostgreSQL yet</h3>
                    <p>
                      Add drinks to your bag and submit an order to see it
                      recorded live here.
                    </p>
                    <button
                      type="button"
                      className="btn btn-lime"
                      onClick={() => setDrawerTab('bag')}
                    >
                      Back to Bag
                    </button>
                  </div>
                ) : (
                  <ul className="pos-order-list">
                    {posOrders.map((order) => (
                      <li key={order.id} className="pos-order-card">
                        <div className="pos-order-top">
                          <strong>{order.orderCode}</strong>
                          <span className={`pos-status-pill pos-status-${order.status}`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="pos-order-meta">
                          {order.customerName} · {order.paymentMethod.toUpperCase()} · $
                          {order.total.toFixed(2)}
                        </p>
                        <ul className="pos-order-items">
                          {order.items.map((it) => (
                            <li key={it.id}>
                              {it.quantity}x {it.name}
                            </li>
                          ))}
                        </ul>
                        {order.status !== 'completed' && order.status !== 'cancelled' && (
                          <button
                            type="button"
                            className="btn btn-outline-light pos-advance-btn"
                            disabled={updatingOrderId === order.id}
                            onClick={() => handleAdvanceStatus(order)}
                          >
                            {updatingOrderId === order.id
                              ? 'Updating...'
                              : order.status === 'pending'
                                ? 'Mark Preparing'
                                : order.status === 'preparing'
                                  ? 'Mark Ready'
                                  : 'Complete Order'}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : checkoutState === 'done' ? (
              <div className="state-panel" role="status">
                <h3>POS Order Saved</h3>
                <p>
                  Order <strong>{lastOrderRef}</strong> has been stored in
                  PostgreSQL and queued for pickup.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-lime"
                    onClick={() => {
                      setCheckoutState('idle')
                      setDrawerTab('orders')
                    }}
                  >
                    View POS Queue
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-light"
                    onClick={() => {
                      setCheckoutState('idle')
                      setCartOpen(false)
                    }}
                  >
                    Continue
                  </button>
                </div>
              </div>
            ) : cart.length === 0 ? (
              <div className="state-panel">
                <h3>Your bag is empty</h3>
                <p>
                  Add a Frappuccino, custom cup, or cafe pass to start a POS
                  order.
                </p>
                <a
                  href="#menu"
                  className="btn btn-lime"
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

                <div className="pos-checkout-fields">
                  <div className="pos-field">
                    <label htmlFor="pos-customer" className="pos-label">
                      Customer Name
                    </label>
                    <input
                      id="pos-customer"
                      type="text"
                      className="pos-input"
                      placeholder="Walk-in Guest"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </div>
                  <div className="pos-field">
                    <label htmlFor="pos-branch" className="pos-label">
                      Pickup Branch
                    </label>
                    <select
                      id="pos-branch"
                      className="pos-input"
                      value={pickupBranchId}
                      onChange={(e) => setPickupBranchId(e.target.value)}
                    >
                      {liveBranches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.city} · {branch.district}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="pos-field">
                    <span className="pos-label">Payment Method</span>
                    <div className="pos-pay-row">
                      {(['cash', 'qris', 'card'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          className={`pos-pay-btn ${paymentMethod === method ? 'is-active' : ''}`}
                          onClick={() => setPaymentMethod(method)}
                        >
                          {method.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {checkoutError && (
                  <p className="form-error" role="alert">
                    {checkoutError}
                  </p>
                )}

                <div className="cart-summary">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>${cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Sales Tax (8.875%)</span>
                    <span>${cartTax.toFixed(2)}</span>
                  </div>
                  <div className="summary-row summary-total">
                    <span>Total</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-lime"
                    disabled={checkoutState === 'submitting'}
                    onClick={handleCheckout}
                  >
                    {checkoutState === 'submitting'
                      ? 'Saving to PostgreSQL...'
                      : 'Submit POS Order'}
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
                <button type="submit" className="btn btn-lime">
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
              <div className="branch-modal-map">
                <BranchOsmMap
                  lat={selectedBranch.lat}
                  lng={selectedBranch.lng}
                  label={`${selectedBranch.city} ${selectedBranch.district}`}
                  zoomDelta={0.0045}
                />
              </div>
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

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-lime"
                  onClick={() => copyBranchAddress(selectedBranch)}
                >
                  {copiedBranchId === selectedBranch.id
                    ? 'Address Copied'
                    : 'Copy Street Address'}
                </button>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${selectedBranch.lat}&mlon=${selectedBranch.lng}#map=17/${selectedBranch.lat}/${selectedBranch.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-light"
                >
                  Open in OpenStreetMap
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
