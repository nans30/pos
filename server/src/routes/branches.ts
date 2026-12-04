import { asc } from 'drizzle-orm'
import { Hono } from 'hono'
import { db } from '../db/index.js'
import { branches } from '../db/schema.js'

export const branchesRoute = new Hono()

branchesRoute.get('/', async (c) => {
  const rows = await db.select().from(branches).orderBy(asc(branches.sortOrder))
  return c.json({ branches: rows })
})
