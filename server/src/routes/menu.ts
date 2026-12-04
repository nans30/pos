import { zValidator } from '@hono/zod-validator'
import { and, asc, eq, ilike, or } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { db } from '../db/index.js'
import { menuItems } from '../db/schema.js'

const specSchema = z.object({
  label: z.string().min(1).max(40),
  value: z.string().min(1).max(60),
})

const createMenuItemSchema = z.object({
  id: z
    .string()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/),
  category: z.enum(['drinks', 'food', 'at-home', 'merchandise']),
  name: z.string().min(2).max(120),
  shortName: z.string().min(2).max(40),
  subtitle: z.string().min(2).max(80),
  description: z.string().min(4).max(400),
  price: z.number().positive().max(500),
  size: z.string().min(1).max(40),
  calories: z.string().min(1).max(30),
  image: z.string().min(1).max(300),
  imageAlt: z.string().min(1).max(200),
  menuOnly: z.boolean().optional().default(true),
  specs: z.array(specSchema).default([]),
  stock: z.number().int().min(0).max(9999).default(30),
  isAvailable: z.boolean().optional().default(true),
})

const updateMenuItemSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  price: z.number().positive().max(500).optional(),
  stock: z.number().int().min(0).max(9999).optional(),
  isAvailable: z.boolean().optional(),
  description: z.string().min(4).max(400).optional(),
})

function serializeMenuItem(row: typeof menuItems.$inferSelect) {
  return {
    id: row.id,
    category: row.category as 'drinks' | 'food' | 'at-home' | 'merchandise',
    name: row.name,
    shortName: row.shortName,
    subtitle: row.subtitle,
    description: row.description,
    price: Number((row.priceCents / 100).toFixed(2)),
    size: row.size,
    calories: row.calories,
    image: row.image,
    imageAlt: row.imageAlt,
    menuOnly: row.menuOnly || undefined,
    specs: row.specs,
    stock: row.stock,
    isAvailable: row.isAvailable,
  }
}

export const menuRoute = new Hono()

menuRoute.get('/', async (c) => {
  const category = c.req.query('category')
  const q = c.req.query('q')?.trim()

  const conditions = []
  if (category && category !== 'all') {
    conditions.push(eq(menuItems.category, category))
  }
  if (q) {
    const pattern = `%${q}%`
    conditions.push(
      or(
        ilike(menuItems.name, pattern),
        ilike(menuItems.shortName, pattern),
        ilike(menuItems.subtitle, pattern),
        ilike(menuItems.description, pattern),
      ),
    )
  }

  const rows = await db
    .select()
    .from(menuItems)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(asc(menuItems.sortOrder), asc(menuItems.name))

  return c.json({ items: rows.map(serializeMenuItem) })
})

menuRoute.get('/:id', async (c) => {
  const id = c.req.param('id')
  const [row] = await db.select().from(menuItems).where(eq(menuItems.id, id))
  if (!row) {
    return c.json({ error: 'Menu item not found' }, 404)
  }
  return c.json({ item: serializeMenuItem(row) })
})

menuRoute.post('/', zValidator('json', createMenuItemSchema), async (c) => {
  const body = c.req.valid('json')
  const [created] = await db
    .insert(menuItems)
    .values({
      id: body.id,
      category: body.category,
      name: body.name,
      shortName: body.shortName,
      subtitle: body.subtitle,
      description: body.description,
      priceCents: Math.round(body.price * 100),
      size: body.size,
      calories: body.calories,
      image: body.image,
      imageAlt: body.imageAlt,
      menuOnly: body.menuOnly,
      specs: body.specs,
      stock: body.stock,
      isAvailable: body.isAvailable,
      sortOrder: 99,
    })
    .returning()

  return c.json({ item: serializeMenuItem(created) }, 201)
})

menuRoute.patch('/:id', zValidator('json', updateMenuItemSchema), async (c) => {
  const id = c.req.param('id')
  const body = c.req.valid('json')

  const updates: Partial<typeof menuItems.$inferInsert> = {
    updatedAt: new Date(),
  }
  if (body.name !== undefined) updates.name = body.name
  if (body.price !== undefined) updates.priceCents = Math.round(body.price * 100)
  if (body.stock !== undefined) updates.stock = body.stock
  if (body.isAvailable !== undefined) updates.isAvailable = body.isAvailable
  if (body.description !== undefined) updates.description = body.description

  const [updated] = await db
    .update(menuItems)
    .set(updates)
    .where(eq(menuItems.id, id))
    .returning()

  if (!updated) {
    return c.json({ error: 'Menu item not found' }, 404)
  }
  return c.json({ item: serializeMenuItem(updated) })
})

menuRoute.delete('/:id', async (c) => {
  const id = c.req.param('id')
  const [deleted] = await db
    .delete(menuItems)
    .where(eq(menuItems.id, id))
    .returning({ id: menuItems.id })

  if (!deleted) {
    return c.json({ error: 'Menu item not found' }, 404)
  }
  return c.json({ deletedId: deleted.id })
})
