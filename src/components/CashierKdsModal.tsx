import { useEffect, useMemo, useRef, useState } from 'react'
import type { BranchLocation } from '../data/catalog'
import type { OrderStatus, PosOrder } from '../lib/api'
import { CloseIcon } from './Icons'

type StatusFilter = 'all' | OrderStatus

interface CashierKdsModalProps {
  open: boolean
  onClose: () => void
  orders: PosOrder[]
  branches: BranchLocation[]
  posConnected: boolean
  updatingOrderId: number | null
  onAdvanceStatus: (order: PosOrder) => Promise<void>
  onCancelOrder: (order: PosOrder) => Promise<void>
  onRefundOrder: (order: PosOrder) => Promise<void>
  onInspectReceipt: (order: PosOrder) => void
  onRefresh: () => Promise<void>
  onBrowseMenu: () => void
}

function RefreshIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 12a8 8 0 1 1-2.34-5.66L20 8.5M20 4v4.5h-4.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function formatOrderTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function CashierKdsModal({
  open,
  onClose,
  orders,
  branches,
  posConnected,
  updatingOrderId,
  onAdvanceStatus,
  onCancelOrder,
  onRefundOrder,
  onInspectReceipt,
  onRefresh,
  onBrowseMenu,
}: CashierKdsModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [actionError, setActionError] = useState('')
  const [confirmTarget, setConfirmTarget] = useState<{
    orderId: number
    type: 'refund' | 'cancel'
  } | null>(null)

  useEffect(() => {
    if (!open) return
    window.setTimeout(() => closeBtnRef.current?.focus(), 20)
  }, [open])

  // Real ledger figures derived strictly from actual orders (R-17, R-38)
  const ledger = useMemo(() => {
    let activeQueue = 0
    let settledTotal = 0
    let qrisTotal = 0
    let cardTotal = 0
    let cashTotal = 0

    for (const order of orders) {
      if (
        order.status === 'pending' ||
        order.status === 'preparing' ||
        order.status === 'ready'
      ) {
        activeQueue += 1
      }
      const isCountable =
        order.status !== 'cancelled' &&
        order.paymentStatus !== 'refunded' &&
        order.paymentStatus !== 'cancelled'

      if (isCountable) {
        settledTotal += order.total
        if (order.paymentMethod === 'qris') qrisTotal += order.total
        else if (order.paymentMethod === 'card') cardTotal += order.total
        else if (order.paymentMethod === 'cash') cashTotal += order.total
      }
    }

    return {
      activeQueue,
      settledTotal: Number(settledTotal.toFixed(2)),
      qrisTotal: Number(qrisTotal.toFixed(2)),
      cardTotal: Number(cardTotal.toFixed(2)),
      cashTotal: Number(cashTotal.toFixed(2)),
    }
  }, [orders])

  const counts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      all: orders.length,
      pending: 0,
      preparing: 0,
      ready: 0,
      completed: 0,
      cancelled: 0,
    }
    for (const o of orders) {
      map[o.status] += 1
    }
    return map
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false
      if (!q) return true
      return (
        order.orderCode.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.items.some((it) => it.name.toLowerCase().includes(q))
      )
    })
  }, [orders, statusFilter, searchQuery])

  if (!open) return null

  async function handleRefreshClick() {
    setRefreshing(true)
    setActionError('')
    try {
      await onRefresh()
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to refresh order queue.',
      )
    } finally {
      setRefreshing(false)
    }
  }

  async function runAction(fn: () => Promise<void>) {
    setActionError('')
    try {
      await fn()
      setConfirmTarget(null)
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not update this order.',
      )
    }
  }

  const branchLookup = new Map(branches.map((b) => [b.id, `${b.city} · ${b.district}`]))

  return (
    <div
      className="overlay-backdrop overlay-backdrop-center kds-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kds-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="kds-modal">
        <div className="pay-modal-head">
          <div>
            <p className="pay-kicker">Cairé Barista &amp; Cashier Desk</p>
            <h2 id="kds-modal-title" className="pay-title">
              Kitchen Display &amp; Register
            </h2>
          </div>

          <div className="pay-head-actions">
            <span className="pay-sync-label">
              {posConnected ? 'Sandbox API Connected' : 'Interactive Demo Mode'}
            </span>
            {posConnected && (
              <button
                type="button"
                className="btn pay-btn-secondary kds-refresh-btn"
                disabled={refreshing}
                onClick={handleRefreshClick}
              >
                <RefreshIcon />
                <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
              </button>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              className="icon-btn pay-close-btn"
              aria-label="Close kitchen display and register"
              onClick={onClose}
            >
              <CloseIcon width={18} height={18} />
            </button>
          </div>
        </div>

        {/* REAL LEDGER STRIP (no invented metrics, R-17) */}
        <section className="kds-ledger" aria-label="Session order summary">
          <div className="kds-ledger-primary">
            <div className="kds-metric">
              <span className="kds-metric-label">Active Queue</span>
              <strong className="kds-metric-val">{ledger.activeQueue}</strong>
            </div>
            <div className="kds-metric">
              <span className="kds-metric-label">Active Revenue</span>
              <strong className="kds-metric-val">${ledger.settledTotal.toFixed(2)}</strong>
            </div>
          </div>

          <dl className="kds-method-split" aria-label="Revenue by payment method">
            <div className="kds-split-item">
              <dt>QRIS</dt>
              <dd>${ledger.qrisTotal.toFixed(2)}</dd>
            </div>
            <div className="kds-split-item">
              <dt>Card</dt>
              <dd>${ledger.cardTotal.toFixed(2)}</dd>
            </div>
            <div className="kds-split-item">
              <dt>Cash</dt>
              <dd>${ledger.cashTotal.toFixed(2)}</dd>
            </div>
          </dl>
        </section>

        {/* FILTER & SEARCH BAR */}
        <div className="kds-toolbar">
          <div className="kds-filter-row" role="tablist" aria-label="Filter orders by kitchen stage">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'pending', label: 'Pending' },
                { id: 'preparing', label: 'Preparing' },
                { id: 'ready', label: 'Ready' },
                { id: 'completed', label: 'Completed' },
                { id: 'cancelled', label: 'Cancelled' },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`kds-filter-btn${active ? ' is-active' : ''}`}
                  onClick={() => setStatusFilter(tab.id)}
                >
                  <span>{tab.label}</span>
                  <span className="kds-filter-count">{counts[tab.id]}</span>
                </button>
              )
            })}
          </div>

          <div className="kds-search-wrap">
            <label htmlFor="kds-search-input" className="sr-only">
              Search orders by code, customer, or drink
            </label>
            <input
              id="kds-search-input"
              type="search"
              className="pay-input kds-search-input"
              placeholder="Find order code or guest..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {actionError && (
          <div className="pay-alert kds-error-banner" role="alert">
            <strong>Action failed:</strong> {actionError}
          </div>
        )}

        {/* EMPTY STATES (R-27) */}
        {orders.length === 0 ? (
          <div className="pay-empty-state">
            <h3>No orders in the kitchen queue yet</h3>
            <p>
              Place an order through the menu and Payment Order checkout to track
              barista prep, payment settlement, and refunds here.
            </p>
            <button
              type="button"
              className="btn pay-btn-primary"
              onClick={() => {
                onClose()
                onBrowseMenu()
              }}
            >
              Browse Menu
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="pay-empty-state">
            <h3>No orders match this filter</h3>
            <p>
              Clear the search query or switch back to All to view every ticket in
              this session.
            </p>
            <button
              type="button"
              className="btn pay-btn-secondary"
              onClick={() => {
                setStatusFilter('all')
                setSearchQuery('')
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <ul className="kds-ticket-grid" aria-label="Order tickets">
            {filteredOrders.map((order) => {
              const busy = updatingOrderId === order.id
              const payStatus = order.paymentStatus ?? 'paid'
              const isPaid = payStatus === 'paid'
              const canAdvance =
                order.status === 'pending' ||
                order.status === 'preparing' ||
                order.status === 'ready'
              const canRefund = isPaid && order.status !== 'cancelled'
              const canCancel = !isPaid && order.status !== 'cancelled' && order.status !== 'completed'
              const isConfirmingRefund =
                confirmTarget?.orderId === order.id && confirmTarget.type === 'refund'
              const isConfirmingCancel =
                confirmTarget?.orderId === order.id && confirmTarget.type === 'cancel'

              const nextStageLabel =
                order.status === 'pending'
                  ? 'Start Preparing'
                  : order.status === 'preparing'
                    ? 'Mark Ready'
                    : 'Complete Order'

              return (
                <li key={order.id} className="kds-ticket">
                  <div className="kds-ticket-top">
                    <div>
                      <div className="kds-ticket-code-row">
                        <strong className="kds-ticket-code">{order.orderCode}</strong>
                        <span className="kds-ticket-time">
                          {formatOrderTime(order.createdAt)}
                        </span>
                      </div>
                      <p className="kds-ticket-guest">
                        {order.customerName}
                        {order.branchId && branchLookup.get(order.branchId)
                          ? ` · ${branchLookup.get(order.branchId)}`
                          : ''}
                      </p>
                    </div>

                    <div className="kds-badges">
                      <span className={`kds-status-tag kds-stage-${order.status}`}>
                        {order.status.toUpperCase()}
                      </span>
                      <span className={`kds-pay-tag kds-pay-${payStatus}`}>
                        {order.paymentMethod.toUpperCase()} · {payStatus.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <hr className="pay-perforation" />

                  <ul className="kds-item-list">
                    {order.items.map((item) => (
                      <li key={item.id} className="kds-item-row">
                        <div>
                          <span className="kds-item-name">
                            {item.quantity}x {item.name}
                          </span>
                          {item.customization && (
                            <span className="kds-item-sub">{item.customization}</span>
                          )}
                        </div>
                        <span className="kds-item-price">
                          ${(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {order.notes && (
                    <p className="pay-receipt-note kds-note">
                      <strong>Note:</strong> {order.notes}
                    </p>
                  )}

                  <div className="kds-ticket-footer">
                    <span className="kds-ticket-total">
                      Total <strong>${order.total.toFixed(2)}</strong>
                    </span>

                    <div className="kds-ticket-actions">
                      {canAdvance && (
                        <button
                          type="button"
                          className="btn pay-btn-primary kds-action-btn"
                          disabled={busy}
                          onClick={() => runAction(() => onAdvanceStatus(order))}
                        >
                          {busy ? 'Updating...' : nextStageLabel}
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn pay-btn-secondary kds-action-btn"
                        onClick={() => onInspectReceipt(order)}
                      >
                        View Receipt
                      </button>

                      {canRefund && !isConfirmingRefund && (
                        <button
                          type="button"
                          className="btn pay-btn-ghost kds-action-btn"
                          disabled={busy}
                          onClick={() =>
                            setConfirmTarget({ orderId: order.id, type: 'refund' })
                          }
                        >
                          Refund
                        </button>
                      )}

                      {isConfirmingRefund && (
                        <button
                          type="button"
                          className="btn kds-danger-btn kds-action-btn"
                          disabled={busy}
                          onClick={() => runAction(() => onRefundOrder(order))}
                        >
                          {busy ? 'Refunding...' : 'Confirm Refund'}
                        </button>
                      )}

                      {canCancel && !isConfirmingCancel && (
                        <button
                          type="button"
                          className="btn pay-btn-ghost kds-action-btn"
                          disabled={busy}
                          onClick={() =>
                            setConfirmTarget({ orderId: order.id, type: 'cancel' })
                          }
                        >
                          Cancel
                        </button>
                      )}

                      {isConfirmingCancel && (
                        <button
                          type="button"
                          className="btn kds-danger-btn kds-action-btn"
                          disabled={busy}
                          onClick={() => runAction(() => onCancelOrder(order))}
                        >
                          {busy ? 'Cancelling...' : 'Confirm Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
