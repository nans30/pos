import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core'

export interface IngredientSpecJson {
  label: string
  value: string
}

export const menuItems = pgTable('menu_items', {
  id: text('id').primaryKey(),
  category: text('category').notNull(), // 'drinks' | 'food' | 'at-home' | 'merchandise'
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  subtitle: text('subtitle').notNull(),
  description: text('description').notNull(),
  priceCents: integer('price_cents').notNull(),
  size: text('size').notNull(),
  calories: text('calories').notNull(),
  image: text('image').notNull(),
  imageAlt: text('image_alt').notNull(),
  menuOnly: boolean('menu_only').notNull().default(false),
  specs: jsonb('specs').$type<IngredientSpecJson[]>().notNull().default([]),
  stock: integer('stock').notNull().default(40),
  isAvailable: boolean('is_available').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export const branches = pgTable('branches', {
  id: text('id').primaryKey(),
  city: text('city').notNull(),
  district: text('district').notNull(),
  address: text('address').notNull(),
  hours: text('hours').notNull(),
  phone: text('phone').notNull(),
  features: jsonb('features').$type<string[]>().notNull().default([]),
  sortOrder: integer('sort_order').notNull().default(0),
})

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderCode: text('order_code').notNull().unique(),
  customerName: text('customer_name').notNull().default('Walk-in Guest'),
  branchId: text('branch_id').references(() => branches.id, { onDelete: 'set null' }),
  paymentMethod: text('payment_method').notNull().default('cash'), // 'cash' | 'qris' | 'card'
  status: text('status').notNull().default('pending'), // 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled'
  subtotalCents: integer('subtotal_cents').notNull(),
  taxCents: integer('tax_cents').notNull(),
  totalCents: integer('total_cents').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  menuItemId: text('menu_item_id'),
  name: text('name').notNull(),
  unitPriceCents: integer('unit_price_cents').notNull(),
  quantity: integer('quantity').notNull(),
  customization: text('customization'),
})
