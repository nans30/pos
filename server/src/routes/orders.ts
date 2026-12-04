import { zValidator } from '@hono/zod-validator'
import { desc, eq, inArray, sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { db } from '../db/index.js'
import { menuItems, orderItems, orders } from '../db/schema.js'

const TAX_RATE = 0.08875 // 8.875% NY sales tax

const createOrderSchema = z.object({
  customerName: z.string().trim().min(1).max(80).default('Walk-in Guest'),
  branchId: z.string().trim().min(1).max(60).optional(),
  paymentMethod: z.enum(['cash', 'qris', 'card']).default('cash'),
  notes: z.string().trim().max(240).optional(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().trim().max(60).optional(),
        name: z.string().trim().min(1).max(140),
        unitPrice: z.number().positive().max(1000),
        quantity: z.number().int().min(1).max(50),
        customization: z.string().trim().max(240).optional(),
      }),
    )
    .min(1),
})

const updateStatusSchema = z.object({
  status: z.enum(['pending', 'preparing', 'ready', 'completed', 'cancelled']),
})

export const ordersRoute = new Hono()

ordersRoute.get('/', async (c) => {
  const limitParam = Number(c.req.query('limit') ?? 30)
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 100) : 30

  const orderRows = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(limit)

  const orderIds = orderRows.map((o) => o.id)
  const itemRows =
    orderIds.length > 0
      ? await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
      : []

  const itemsByOrder = new Map<number, typeof itemRows>()
  for (const row of itemRows) {
    const list = itemsByOrder.get(row.orderId) ?? []
    list.push(row)
    itemsByOrder.set(row.orderId, list)
  }

  const formatted = orderRows.map((order) => ({
    id: order.id,
    orderCode: order.orderCode,
    customerName: order.customerName,
    branchId: order.branchId,
    paymentMethod: order.paymentMethod,
    status: order.status,
    subtotal: Number((order.subtotalCents / 100).toFixed(2)),
    tax: Number((order.taxCents / 100).toFixed(2)),
    total: Number((order.totalCents / 100).toFixed(2)),
    notes: order.notes,
    createdAt: order.createdAt,
    items: (itemsByOrder.get(order.id) ?? []).map((it) => ({
      id: it.id,
      menuItemId: it.menuItemId,
      name: it.name,
      unitPrice: Number((it.unitPriceCents / 100).toFixed(2)),
      quantity: it.quantity,
      customization: it.customization,
    })),
  }))

  const activeOrders = formatted.filter((o) => o.status !== 'cancelled')
  const totalRevenue = Number(
    activeOrders.reduce((sum, o) => sum + o.total, 0).toFixed(2),
  )

  return c.json({
    orders: formatted,
    summary: {
      totalOrders: activeOrders.length,
      totalRevenue,
    },
  })
})

ordersRoute.post('/', zValidator('json', createOrderSchema), async (c) => {
  const body = c.req.valid('json')

  const result = await db.transaction(async (tx) => {
    const subtotalCents = body.items.reduce(
      (sum, item) => sum + Math.round(item.unitPrice * 100) * item.quantity,
      0,
    )
    const taxCents = Math.round(subtotalCents * TAX_RATE)
    const totalCents = subtotalCents + taxCents

    const randomSuffix = Math.floor(1000 + Math.random() * 9000)
    const orderCode = `SB-${randomSuffix}`

    const [createdOrder] = await tx
      .insert(orders)
      .values({
        orderCode,
        customerName: body.customerName,
        branchId: body.branchId ?? null,
        paymentMethod: body.paymentMethod,
        status: 'pending',
        subtotalCents,
        taxCents,
        totalCents,
        notes: body.notes ?? null,
      })
      .returning()

    const insertedItems = await tx
      .insert(orderItems)
      .values(
        body.items.map((item) => ({
          orderId: createdOrder.id,
          menuItemId: item.menuItemId ?? null,
          name: item.name,
          unitPriceCents: Math.round(item.unitPrice * 100),
          quantity: item.quantity,
          customization: item.customization ?? null,
        })),
      )
      .returning()

    // Decrement stock for known catalog items (never below 0)
    for (const item of body.items) {
      if (item.menuItemId) {
        await tx
          .update(menuItems)
          .set({
            stock: sql`GREATEST(${menuItems.stock} - ${item.quantity}, 0)`,
            updatedAt: new Date(),
          })
          .where(eq(menuItems.id, item.menuItemId))
      }
    }

    return { createdOrder, insertedItems }
  })

  return c.json(
    {
      order: {
        id: result.createdOrder.id,
        orderCode: result.createdOrder.orderCode,
        customerName: result.createdOrder.customerName,
        branchId: result.createdOrder.branchId,
        paymentMethod: result.createdOrder.paymentMethod,
        status: result.createdOrder.status,
        subtotal: Number((result.createdOrder.subtotalCents / 100).toFixed(2)),
        tax: Number((result.createdOrder.taxCents / 100).toFixed(2)),
        total: Number((result.createdOrder.totalCents / 100).toFixed(2)),
        notes: result.createdOrder.notes,
        createdAt: result.createdOrder.createdAt,
        items: result.insertedItems.map((it) => ({
          id: it.id,
          menuItemId: it.menuItemId,
          name: it.name,
          unitPrice: Number((it.unitPriceCents / 100).toFixed(2)),
          quantity: it.quantity,
          customization: it.customization,
        })),
      },
    },
    201,
  )
})

ordersRoute.patch('/:id/status', zValidator('json', updateStatusSchema), async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: 'Invalid order id' }, 400)
  }

  const { status } = c.req.valid('json')
  const [updated] = await db
    .update(orders)
    .set({ status, updatedAt: new Date() })
    .where(eq(orders.id, id))
    .returning()

  if (!updated) {
    return c.json({ error: 'Order not found' }, 404)
  }

  return c.json({
    order: {
      id: updated.id,
      orderCode: updated.orderCode,
      status: updated.status,
      updatedAt: updated.updatedAt,
    },
  })
})
