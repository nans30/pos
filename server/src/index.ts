import 'dotenv/config'
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { checkDbHealth } from './db/index.js'
import { branchesRoute } from './routes/branches.js'
import { menuRoute } from './routes/menu.js'
import { ordersRoute } from './routes/orders.js'

const app = new Hono()

const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173'

app.use('*', logger())
app.use(
  '/api/*',
  cors({
    origin: [corsOrigin, 'http://127.0.0.1:5173'],
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  }),
)

app.get('/api/health', async (c) => {
  try {
    await checkDbHealth()
    return c.json({ ok: true, database: 'postgresql', status: 'connected' })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database connection failed'
    return c.json({ ok: false, database: 'postgresql', error: message }, 503)
  }
})

app.route('/api/menu', menuRoute)
app.route('/api/branches', branchesRoute)
app.route('/api/orders', ordersRoute)

app.onError((err, c) => {
  console.error('[hono-pos-error]', err)
  return c.json({ error: err.message || 'Internal Server Error' }, 500)
})

const port = Number(process.env.PORT ?? 3001)

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`Starbuck POS Hono API running at http://localhost:${info.port}`)
  },
)
