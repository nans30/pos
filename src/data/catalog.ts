export type MenuCategory = 'all' | 'drinks' | 'food' | 'at-home' | 'merchandise'

export interface IngredientSpec {
  label: string
  value: string
}

export interface MenuItem {
  id: string
  category: Exclude<MenuCategory, 'all'>
  name: string
  shortName: string
  subtitle: string
  description: string
  price: number
  size: string
  calories: string
  image: string
  imageAlt: string
  /** Menu-only items appear in the Signature Menu but not in the hero switcher or cup builder. */
  menuOnly?: boolean
  specs: IngredientSpec[]
}

export interface CafePass {
  id: string
  name: string
  tagline: string
  price: number
  cadence: string
  theme: 'light' | 'dark'
  perks: string[]
  ctaLabel: string
}

export interface PourPillar {
  id: string
  title: string
  detail: string
  side: 'left' | 'right'
}

export interface BranchLocation {
  id: string
  city: string
  district: string
  address: string
  hours: string
  phone: string
  features: string[]
  lat: number
  lng: number
}

export const CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'all', label: 'All Menu' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'food', label: 'Food' },
  { id: 'at-home', label: 'At Home' },
  { id: 'merchandise', label: 'Merchandise' },
]

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'mocha-frapp',
    category: 'drinks',
    name: 'Mocha Frappuccino Delight',
    shortName: 'MOCHA FRAPP',
    subtitle: 'DARK COCOA & ROAST BLEND',
    description:
      'Roast coffee, rich dark mocha sauce, and chilled milk blended with ice, finished with whipped cream and cocoa drizzle.',
    price: 6.45,
    size: 'Grande (16 fl oz)',
    calories: '370 cal',
    image: '/images/menu/frappe-chocolate.png',
    imageAlt: 'Mocha Frappuccino with dark chocolate drizzle down the cup, whipped cream, and chocolate shavings',
    specs: [
      { label: 'Milk', value: 'Whole or Oat' },
      { label: 'Cream', value: 'Whipped' },
      { label: 'Finish', value: 'Mocha Drizzle' },
    ],
  },
  {
    id: 'caramel-latte',
    category: 'drinks',
    name: 'Caramel Ribbon Latte',
    shortName: 'CARAMEL LATTE',
    subtitle: 'SIGNATURE CARAMEL SWIRL',
    description:
      'Golden caramel layered with dark chocolate sauce and ice, topped with whipped cream and fine chocolate shavings.',
    price: 6.25,
    size: 'Grande (16 fl oz)',
    calories: '380 cal',
    image: '/images/menu/frappe-caramel-choc.png',
    imageAlt: 'Caramel Frappuccino layered with chocolate, topped with whipped cream and chocolate shavings',
    specs: [
      { label: 'Milk', value: '2% Milk' },
      { label: 'Syrup', value: 'Dark Caramel' },
      { label: 'Finish', value: 'Choc Shavings' },
    ],
  },
  {
    id: 'vanilla-bean',
    category: 'drinks',
    name: 'Vanilla Bean Crumble',
    shortName: 'VANILLA BEAN',
    subtitle: 'CAFFEINE-FREE CLASSIC',
    description:
      'Smooth milk and real Madagascar vanilla bean blended with ice, finished with whipped cream and a golden sugar crumble.',
    price: 5.75,
    size: 'Grande (16 fl oz)',
    calories: '380 cal',
    image: '/images/menu/frappe-crumble.png',
    imageAlt: 'Vanilla Bean Frappuccino topped with whipped cream, golden sugar crumble, and a green straw',
    specs: [
      { label: 'Base', value: 'Creme Blend' },
      { label: 'Flavor', value: 'Vanilla Bean' },
      { label: 'Finish', value: 'Sugar Crumble' },
    ],
  },
  {
    id: 'hazelnut-brew',
    category: 'drinks',
    name: 'Hazelnut Cold Brew',
    shortName: 'HAZELNUT BREW',
    subtitle: 'SLOW-STEEPED COLD BREW',
    description:
      'Slow-steeped cold brew layered with toasted hazelnut syrup, sweet cream cold foam, and crunchy roasted nut crumble.',
    price: 6.15,
    size: 'Grande (16 fl oz)',
    calories: '290 cal',
    image: '/images/menu/hazelnut-cold-brew.png',
    imageAlt: 'Iced Hazelnut Cold Brew layered with cream and roasted nut crumble',
    specs: [
      { label: 'Roast', value: 'Cold Brew' },
      { label: 'Syrup', value: 'Hazelnut' },
      { label: 'Finish', value: 'Nut Crumble' },
    ],
  },
  {
    id: 'matcha-cream',
    category: 'drinks',
    menuOnly: true,
    name: 'Matcha Cream Frappuccino',
    shortName: 'MATCHA CREAM',
    subtitle: 'CEREMONIAL GREEN TEA',
    description:
      'Stone-ground matcha folded through milk and ice, ribboned with matcha sauce and topped with whipped cream.',
    price: 6.55,
    size: 'Grande (16 fl oz)',
    calories: '340 cal',
    image: '/images/menu/frappe-matcha.png',
    imageAlt: 'Matcha Cream Frappuccino with green matcha ribbons and whipped cream',
    specs: [
      { label: 'Base', value: 'Matcha + Milk' },
      { label: 'Sauce', value: 'Matcha Drizzle' },
      { label: 'Finish', value: 'Whipped Cream' },
    ],
  },
  {
    id: 'strawberry-cheesecake',
    category: 'drinks',
    menuOnly: true,
    name: 'Strawberry Cheesecake Frappuccino',
    shortName: 'STRAWBERRY CHEESECAKE',
    subtitle: 'BERRY & BISCUIT CRUMB',
    description:
      'Strawberry puree swirled into a creamy blend, layered with cookie crumble and finished with berry sauce and whipped cream.',
    price: 6.85,
    size: 'Grande (16 fl oz)',
    calories: '420 cal',
    image: '/images/menu/frappe-strawberry-crumble.png',
    imageAlt: 'Pink Strawberry Frappuccino with biscuit crumble, strawberry drizzle, and a green straw',
    specs: [
      { label: 'Base', value: 'Strawberry Cream' },
      { label: 'Layer', value: 'Biscuit Crumble' },
      { label: 'Finish', value: 'Berry Sauce' },
    ],
  },
  {
    id: 'strawberry-swirl',
    category: 'drinks',
    menuOnly: true,
    name: 'Strawberry Cream Swirl',
    shortName: 'STRAWBERRY SWIRL',
    subtitle: 'FRUIT & CREAM BLEND',
    description:
      'Fresh strawberry blended with vanilla cream and ice, swirled with berry compote and drizzled with strawberry sauce.',
    price: 6.35,
    size: 'Grande (16 fl oz)',
    calories: '390 cal',
    image: '/images/menu/frappe-strawberry-swirl.png',
    imageAlt: 'Strawberry Cream Frappuccino with red and white swirls, whipped cream, and a green straw',
    specs: [
      { label: 'Base', value: 'Vanilla Cream' },
      { label: 'Fruit', value: 'Strawberry' },
      { label: 'Finish', value: 'Berry Drizzle' },
    ],
  },
  {
    id: 'matcha-brownie',
    category: 'drinks',
    menuOnly: true,
    name: 'Matcha Brownie Frappuccino',
    shortName: 'MATCHA BROWNIE',
    subtitle: 'GREEN TEA & COCOA SLAB',
    description:
      'Roasted grain cream blended with ice, a ribbon of matcha, whipped cream dusted with matcha, and a cocoa brownie slab on top.',
    price: 6.95,
    size: 'Grande (16 fl oz)',
    calories: '450 cal',
    image: '/images/menu/frappe-matcha-brownie.png',
    imageAlt: 'Matcha Brownie Frappuccino with whipped cream, matcha dust, and a chocolate brownie slab',
    specs: [
      { label: 'Base', value: 'Roasted Grain' },
      { label: 'Layer', value: 'Matcha Ribbon' },
      { label: 'Topper', value: 'Cocoa Brownie' },
    ],
  },
  {
    id: 'almond-croissant',
    category: 'food',
    name: 'Toasted Almond Croissant',
    shortName: 'ALMOND CROISSANT',
    subtitle: 'WARM BAKERY PAIRING',
    description:
      'Flaky laminated butter pastry filled with sweet almond frangipane and crowned with toasted sliced almonds.',
    price: 4.95,
    size: 'Single Pastry',
    calories: '410 cal',
    image: '/images/menu/almond-croissant.png',
    imageAlt: 'Toasted almond croissant topped with sliced almonds and powdered sugar on a white studio background',
    specs: [
      { label: 'Served', value: 'Warmed' },
      { label: 'Filling', value: 'Almond Cream' },
      { label: 'Allergen', value: 'Wheat, Nuts' },
    ],
  },
  {
    id: 'espresso-brownie',
    category: 'food',
    name: 'Double Chocolate Brownie',
    shortName: 'CHOCO BROWNIE',
    subtitle: 'RICH COCOA BITE',
    description:
      'Dense dark-chocolate brownie baked with semi-sweet chunks to pair cleanly alongside cold brew or mocha blends.',
    price: 4.25,
    size: 'Single Square',
    calories: '480 cal',
    image: '/images/menu/choco-brownie.png',
    imageAlt: 'Double chocolate brownie with a fudgy cracked top',
    specs: [
      { label: 'Cocoa', value: '70% Dark' },
      { label: 'Served', value: 'Room or Warm' },
      { label: 'Pairing', value: 'Mocha Frapp' },
    ],
  },
  {
    id: 'pike-place-roast',
    category: 'at-home',
    name: 'Pike Place Whole Bean',
    shortName: 'PIKE PLACE BEAN',
    subtitle: 'MEDIUM ROAST BAG',
    description:
      'Well-rounded Latin American blend with subtle cocoa and toasted nut notes, roasted for daily drip or pour-over brewing.',
    price: 14.95,
    size: '12 oz Bag',
    calories: '0 cal',
    image: '/images/menu/whole-bean-bag.png',
    imageAlt: 'Kraft bag of roasted whole coffee beans with beans spilled in front',
    specs: [
      { label: 'Roast', value: 'Medium' },
      { label: 'Notes', value: 'Cocoa, Prune' },
      { label: 'Format', value: 'Whole Bean' },
    ],
  },
  {
    id: 'forest-tumbler',
    category: 'merchandise',
    name: 'Deep Forest Cold Cup Tumbler',
    shortName: 'FOREST TUMBLER',
    subtitle: 'INSULATED 24 OZ TUMBLER',
    description:
      'Double-wall stainless steel cold cup in matte deep forest green with a matching press-in lid and reusable straw.',
    price: 24.95,
    size: '24 fl oz',
    calories: 'Reusable',
    image: '/images/menu/forest-tumbler.png',
    imageAlt: 'Matte deep forest green stainless steel cold cup tumbler with matching lid and straw',
    specs: [
      { label: 'Material', value: '18/8 Steel' },
      { label: 'Finish', value: 'Matte Pine' },
      { label: 'Includes', value: 'Reusable Straw' },
    ],
  },
]

export const CAFE_PASSES: CafePass[] = [
  {
    id: 'pass-daily',
    name: 'DAILY POUR',
    tagline: 'Built for iced coffee and cold brew regulars.',
    price: 29,
    cadence: 'per month (demo pass)',
    theme: 'light',
    perks: [
      'One Grande iced brew or Frappuccino on weekdays',
      'Free oat or almond milk swap on every cup',
      'Priority counter pickup through mobile order',
      'Pause or cancel before the next billing date',
    ],
    ctaLabel: 'Add Daily Pour Pass',
  },
  {
    id: 'pass-roastery',
    name: 'ROASTERY CLUB',
    tagline: 'For cafe visits plus whole beans brewed at home.',
    price: 44,
    cadence: 'per month (demo pass)',
    theme: 'dark',
    perks: [
      'Two 12 oz small-batch whole-bean bags delivered monthly',
      'Four handcrafted cafe drinks per month at any branch',
      'Custom grind option for pour-over, drip, or espresso',
      'Early access to seasonal single-origin roasts',
    ],
    ctaLabel: 'Add Roastery Club Pass',
  },
]

export const POUR_PILLARS: PourPillar[] = [
  {
    id: 'roast',
    title: 'SMALL-BATCH ROAST',
    detail: 'Whole arabica beans roasted to bring out cocoa depth without burnt bitterness.',
    side: 'left',
  },
  {
    id: 'sweetness',
    title: 'ADJUSTABLE SWEETNESS',
    detail: 'Choose full syrup, half sweet, or unsweetened cold foam on every handcrafted blend.',
    side: 'left',
  },
  {
    id: 'milk',
    title: 'DAIRY & PLANT MILKS',
    detail: 'Steamed or chilled whole, 2%, oat, and almond milk prepared on dedicated pitchers.',
    side: 'right',
  },
  {
    id: 'pickup',
    title: 'MADE WHEN YOU ORDER',
    detail: 'Ice, espresso, and milk are blended fresh to order so texture holds to the final sip.',
    side: 'right',
  },
]

export const BRANCHES: BranchLocation[] = [
  {
    id: 'ny-soho',
    city: 'New York',
    district: 'SoHo Flagship',
    address: '542 Broadway, New York, NY 10012',
    hours: 'Daily, 06:00 - 21:00',
    phone: '(212) 555-0148',
    features: ['Reserve Bar', 'Mobile Order', 'Outdoor Patio'],
    lat: 40.7233,
    lng: -73.9985,
  },
  {
    id: 'ny-bryant',
    city: 'New York',
    district: 'Bryant Park Corner',
    address: '1080 Avenue of the Americas, NY 10018',
    hours: 'Mon - Sat, 06:30 - 20:30',
    phone: '(212) 555-0192',
    features: ['Nitro Cold Brew', 'Mobile Order', 'Wi-Fi Lounge'],
    lat: 40.754,
    lng: -73.984,
  },
  {
    id: 'seattle-pike',
    city: 'Seattle',
    district: 'Pike Place Heritage',
    address: '1912 Pike Pl, Seattle, WA 98101',
    hours: 'Daily, 06:00 - 20:00',
    phone: '(206) 555-0114',
    features: ['Heritage Roasts', 'Merchandise Wall', 'Express Pickup'],
    lat: 47.6097,
    lng: -122.3422,
  },
  {
    id: 'chicago-magmile',
    city: 'Chicago',
    district: 'Michigan Ave Roastery',
    address: '646 N Michigan Ave, Chicago, IL 60611',
    hours: 'Daily, 07:00 - 21:00',
    phone: '(312) 555-0165',
    features: ['Small-Lot Roasts', 'Artisan Bakery', 'Mobile Order'],
    lat: 41.8936,
    lng: -87.6242,
  },
  {
    id: 'sf-ferry',
    city: 'San Francisco',
    district: 'Embarcadero Pier',
    address: '1 Ferry Building, San Francisco, CA 94111',
    hours: 'Daily, 06:30 - 19:30',
    phone: '(415) 555-0137',
    features: ['Waterfront Seating', 'Mobile Order', 'Cold Foam Bar'],
    lat: 37.7955,
    lng: -122.3937,
  },
  {
    id: 'austin-domain',
    city: 'Austin',
    district: 'Congress Ave Cafe',
    address: '600 Congress Ave, Austin, TX 78701',
    hours: 'Daily, 06:00 - 20:30',
    phone: '(512) 555-0180',
    features: ['Drive-Thru', 'Cold Brew Tap', 'Study Tables'],
    lat: 30.2682,
    lng: -97.7429,
  },
]
