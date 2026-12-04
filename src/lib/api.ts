import type { BranchLocation, MenuItem } from '../data/catalog'

export interface LiveMenuItem extends MenuItem {
  stock?: number
  isAvailable?: boolean
}

export type PaymentMethod = 'cash' | 'qris' | 'card'
export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled'

export interface PosOrderItem {
  id: number
  menuItemId: string | null
  name: string
  unitPrice: number
  quantity: number
  customization: string | null
}

export interface PosOrder {
  id: number
  orderCode: string
  customerName: string
  branchId: string | null
  paymentMethod: PaymentMethod
  status: OrderStatus
  subtotal: number
  tax: number
  total: number
  notes: string | null
  createdAt: string
  items: PosOrderItem[]
}

export interface CreateOrderPayload {
  customerName: string
  branchId?: string
  paymentMethod: PaymentMethod
  notes?: string
  items: {
    menuItemId?: string
    name: string
    unitPrice: number
    quantity: number
    customization?: string
  }[]
}

export async function fetchHealth(): Promise<{ ok: boolean; database?: string }> {
  const res = await fetch('/api/health')
  if (!res.ok) throw new Error('API health check failed')
  return res.json()
}

export async function fetchMenu(): Promise<LiveMenuItem[]> {
  const res = await fetch('/api/menu')
  if (!res.ok) throw new Error('Failed to load menu from PostgreSQL')
  const data = (await res.json()) as { items: LiveMenuItem[] }
  return data.items
}

export async function fetchBranches(): Promise<BranchLocation[]> {
  const res = await fetch('/api/branches')
  if (!res.ok) throw new Error('Failed to load branches')
  const data = (await res.json()) as { branches: BranchLocation[] }
  return data.branches
}

export async function fetchOrders(): Promise<{
  orders: PosOrder[]
  summary: { totalOrders: number; totalRevenue: number }
}> {
  const res = await fetch('/api/orders?limit=20')
  if (!res.ok) throw new Error('Failed to load POS orders')
  return res.json()
}

export async function createOrder(payload: CreateOrderPayload): Promise<PosOrder> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(errBody.error || 'Failed to place POS order')
  }
  const data = (await res.json()) as { order: PosOrder }
  return data.order
}

export async function updateOrderStatus(
  orderId: number,
  status: OrderStatus,
): Promise<{ id: number; orderCode: string; status: OrderStatus }> {
  const res = await fetch(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error('Failed to update order status')
  const data = (await res.json()) as {
    order: { id: number; orderCode: string; status: OrderStatus }
  }
  return data.order
}
