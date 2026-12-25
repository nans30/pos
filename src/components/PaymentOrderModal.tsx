import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { BranchLocation } from '../data/catalog'
import {
  fetchPaymentStatus,
  simulateSandboxPayment,
  type PaymentMethod,
  type PosOrder,
} from '../lib/api'
import { CloseIcon } from './Icons'

export interface PaymentCartEntry {
  id: string
  menuItemId?: string
  name: string
  subtitle: string
  price: number
  image: string
  imageAlt: string
  quantity: number
}

export interface PaymentSubmitDetails {
  customerName: string
  branchId: string
  paymentMethod: PaymentMethod
  notes?: string
  cashTendered?: number
  cashChange?: number
  cardLast4?: string
}

interface PaymentOrderModalProps {
  open: boolean
  onClose: () => void
  cart: PaymentCartEntry[]
  branches: BranchLocation[]
  customerName: string
  onCustomerNameChange: (value: string) => void
  pickupBranchId: string
  onPickupBranchChange: (value: string) => void
  paymentMethod: PaymentMethod
  onPaymentMethodChange: (value: PaymentMethod) => void
  orderNotes: string
  onOrderNotesChange: (value: string) => void
  onUpdateQuantity: (entryId: string, delta: number) => void
  onBrowseMenu: () => void
  onSubmitOrder: (details: PaymentSubmitDetails) => Promise<PosOrder>
  onSaveDemoOrder: (details: PaymentSubmitDetails) => PosOrder
  onUpdateDemoPaymentStatus: (
    orderCode: string,
    status: 'paid' | 'cancelled',
  ) => PosOrder | null
  onViewQueue: () => void
  onRefreshOrders: () => Promise<void>
  posConnected: boolean
  inspectOrder: PosOrder | null
  onClearInspectOrder: () => void
}

interface ReceiptContext {
  order: PosOrder
  isDemo: boolean
  cashTendered?: number
  cashChange?: number
}

function QrIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM18 18h3v3h-3z" fill="currentColor" />
    </svg>
  )
}

function CardIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M2.5 10h19" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6.5 15h4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function CashIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="6" width="19" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.75" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6 9.5v5M18 9.5v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function PrinterIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 9V3.5h12V9" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="3" y="9" width="18" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6 14.5h12v6H6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

function CheckMarkIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.2 12.4l2.5 2.5 5.2-5.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Deterministic visual QR pattern derived from order payload for demo QRIS checkout.
 */
function DemoQrisSvg({ seed, amountLabel }: { seed: string; amountLabel: string }) {
  const cells = useMemo(() => {
    const size = 15
    let hash = 2166136261
    for (let i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i)
      hash = Math.imul(hash, 16777619)
    }

    const matrix: { x: number; y: number }[] = []
    const inFinder = (x: number, y: number) =>
      (x < 5 && y < 5) || (x >= size - 5 && y < 5) || (x < 5 && y >= size - 5)

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (inFinder(x, y)) continue
        const bit = ((hash >>> ((x * 7 + y * 13) % 24)) ^ (x * 3 + y * 5)) & 1
        if (bit === 1) matrix.push({ x, y })
      }
    }
    return matrix
  }, [seed])

  return (
    <svg
      className="pay-qris-svg"
      width="164"
      height="164"
      viewBox="0 0 15 15"
      role="img"
      aria-label={`Demo QRIS payment code for ${amountLabel}`}
    >
      <rect width="15" height="15" fill="#F5EFE1" />
      {/* Top-left finder */}
      <rect x="0.5" y="0.5" width="4" height="4" fill="none" stroke="#2A0B0D" strokeWidth="0.9" />
      <rect x="1.8" y="1.8" width="1.4" height="1.4" fill="#2A0B0D" />
      {/* Top-right finder */}
      <rect x="10.5" y="0.5" width="4" height="4" fill="none" stroke="#2A0B0D" strokeWidth="0.9" />
      <rect x="11.8" y="1.8" width="1.4" height="1.4" fill="#2A0B0D" />
      {/* Bottom-left finder */}
      <rect x="0.5" y="10.5" width="4" height="4" fill="none" stroke="#2A0B0D" strokeWidth="0.9" />
      <rect x="1.8" y="11.8" width="1.4" height="1.4" fill="#2A0B0D" />
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x + 0.12}
          y={cell.y + 0.12}
          width="0.76"
          height="0.76"
          fill="#2A0B0D"
        />
      ))}
    </svg>
  )
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function PaymentOrderModal({
  open,
  onClose,
  cart,
  branches,
  customerName,
  onCustomerNameChange,
  pickupBranchId,
  onPickupBranchChange,
  paymentMethod,
  onPaymentMethodChange,
  orderNotes,
  onOrderNotesChange,
  onUpdateQuantity,
  onBrowseMenu,
  onSubmitOrder,
  onSaveDemoOrder,
  onUpdateDemoPaymentStatus,
  onViewQueue,
  onRefreshOrders,
  posConnected,
  inspectOrder,
  onClearInspectOrder,
}: PaymentOrderModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sandboxBusy, setSandboxBusy] = useState(false)
  const [autoPollEnabled, setAutoPollEnabled] = useState(true)
  const [sandboxStatusMsg, setSandboxStatusMsg] = useState('')
  const [apiError, setApiError] = useState('')
  const [validationError, setValidationError] = useState('')
  const [pendingOrder, setPendingOrder] = useState<PosOrder | null>(null)
  const [receipt, setReceipt] = useState<ReceiptContext | null>(null)

  // Method-specific state
  const [qrisScanned, setQrisScanned] = useState(false)
  const [cardHolder, setCardHolder] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvc, setCardCvc] = useState('')
  const [cashInput, setCashInput] = useState<string | null>(null)

  const subtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.price * entry.quantity, 0),
    [cart],
  )
  const tax = subtotal * 0.08875
  const total = Number((subtotal + tax).toFixed(2))

  const displayCashInput = cashInput ?? (cart.length > 0 ? total.toFixed(2) : '')
  const cashTenderedNum = Number.parseFloat(displayCashInput)
  const validCashNum = Number.isFinite(cashTenderedNum) ? cashTenderedNum : 0
  const cashChange = Number((validCashNum - total).toFixed(2))
  const cashShortfall = displayCashInput.trim() !== '' && validCashNum < total

  const activeBranch =
    branches.find((b) => b.id === pickupBranchId) ?? branches[0]

  useEffect(() => {
    if (!open) return
    window.setTimeout(() => closeBtnRef.current?.focus(), 20)
  }, [open])

  // Auto-poll live Sandbox Gateway status every 4s while awaiting settlement (with user pause control, R-39)
  useEffect(() => {
    if (!open || !pendingOrder || !posConnected || !autoPollEnabled) return
    if (pendingOrder.orderCode.startsWith('DEMO-')) return

    const timer = window.setInterval(async () => {
      try {
        const res = await fetchPaymentStatus(pendingOrder.orderCode)
        if (res.paymentStatus === 'paid') {
          await onRefreshOrders()
          setPendingOrder(null)
          setReceipt({ order: res.order, isDemo: false })
        }
      } catch {
        // Ignore transient poll errors; user can still check manually
      }
    }, 4000)

    return () => window.clearInterval(timer)
  }, [open, pendingOrder, posConnected, autoPollEnabled, onRefreshOrders])

  if (!open) return null

  const displayedReceipt: ReceiptContext | null = inspectOrder
    ? { order: inspectOrder, isDemo: inspectOrder.orderCode.startsWith('DEMO-') }
    : receipt

  const receiptBranch = displayedReceipt
    ? branches.find((b) => b.id === displayedReceipt.order.branchId)
    : activeBranch

  function validateBeforeSubmit(): PaymentSubmitDetails | null {
    setValidationError('')
    setApiError('')

    if (cart.length === 0) {
      setValidationError('Add at least one item before confirming payment.')
      return null
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '')
      if (cardHolder.trim().length < 2) {
        setValidationError('Enter the cardholder name printed on the card.')
        return null
      }
      if (digits.length < 13 || digits.length > 16) {
        setValidationError('Enter a 13 to 16 digit card number.')
        return null
      }
      const expMatch = /^(\d{2})\/(\d{2})$/.exec(cardExpiry.trim())
      if (!expMatch) {
        setValidationError('Enter card expiry in MM/YY format.')
        return null
      }
      const month = Number(expMatch[1])
      if (month < 1 || month > 12) {
        setValidationError('Expiry month must be between 01 and 12.')
        return null
      }
      if (!/^\d{3,4}$/.test(cardCvc.trim())) {
        setValidationError('Enter a 3 or 4 digit security code.')
        return null
      }
    }

    if (paymentMethod === 'cash') {
      if (!Number.isFinite(cashTenderedNum) || cashTenderedNum < total) {
        setValidationError(
          `Cash received must be at least $${total.toFixed(2)} to settle this order.`,
        )
        return null
      }
    }

    return {
      customerName: customerName.trim() || 'Walk-in Guest',
      branchId: pickupBranchId,
      paymentMethod,
      notes: orderNotes.trim() || undefined,
      cashTendered: paymentMethod === 'cash' ? validCashNum : undefined,
      cashChange: paymentMethod === 'cash' ? Math.max(0, cashChange) : undefined,
      cardLast4:
        paymentMethod === 'card'
          ? cardNumber.replace(/\D/g, '').slice(-4)
          : undefined,
    }
  }

  async function handleConfirmPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const payload = validateBeforeSubmit()
    if (!payload) return

    setApiError('')
    setSandboxStatusMsg('')

    // Seamless Vercel / Frontend-only Interactive Demo Mode when backend is offline
    if (!posConnected) {
      const demoOrder = onSaveDemoOrder(payload)
      if (demoOrder.paymentStatus === 'pending' && demoOrder.payment) {
        setPendingOrder(demoOrder)
      } else {
        setReceipt({
          order: demoOrder,
          isDemo: true,
          cashTendered: payload.cashTendered,
          cashChange: payload.cashChange,
        })
      }
      setQrisScanned(false)
      return
    }

    setSubmitting(true)
    try {
      const savedOrder = await onSubmitOrder(payload)
      if (savedOrder.paymentStatus === 'pending' && savedOrder.payment) {
        setPendingOrder(savedOrder)
      } else {
        setReceipt({
          order: savedOrder,
          isDemo: false,
          cashTendered: payload.cashTendered,
          cashChange: payload.cashChange,
        })
      }
      setQrisScanned(false)
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not reach the local POS server.'
      setApiError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  function handleLocalDemoFallback() {
    const payload = validateBeforeSubmit()
    if (!payload) return
    const demoOrder = onSaveDemoOrder(payload)
    if (demoOrder.paymentStatus === 'pending' && demoOrder.payment) {
      setPendingOrder(demoOrder)
    } else {
      setReceipt({
        order: demoOrder,
        isDemo: true,
        cashTendered: payload.cashTendered,
        cashChange: payload.cashChange,
      })
    }
    setApiError('')
    setQrisScanned(false)
  }

  async function handleSandboxAction(action: 'settle' | 'cancel') {
    if (!pendingOrder) return
    setSandboxStatusMsg('')

    // Handle local interactive demo orders without network calls
    if (pendingOrder.orderCode.startsWith('DEMO-')) {
      const updated = onUpdateDemoPaymentStatus(
        pendingOrder.orderCode,
        action === 'settle' ? 'paid' : 'cancelled',
      )
      setPendingOrder(null)
      if (action === 'settle' && updated) {
        setReceipt({ order: updated, isDemo: true })
      } else {
        setSandboxStatusMsg(`Demo order ${pendingOrder.orderCode} was cancelled.`)
      }
      return
    }

    setSandboxBusy(true)
    try {
      const res = await simulateSandboxPayment(pendingOrder.orderCode, action)
      await onRefreshOrders()
      if (action === 'settle') {
        setPendingOrder(null)
        setReceipt({ order: res.order, isDemo: false })
      } else {
        setPendingOrder(null)
        setSandboxStatusMsg(`Order ${res.order.orderCode} was cancelled in Sandbox.`)
      }
    } catch (err) {
      setSandboxStatusMsg(
        err instanceof Error ? err.message : 'Unable to reach Sandbox payment endpoint.',
      )
    } finally {
      setSandboxBusy(false)
    }
  }

  async function handleCheckSandboxStatus() {
    if (!pendingOrder) return
    if (pendingOrder.orderCode.startsWith('DEMO-')) {
      setSandboxStatusMsg('Interactive Demo Mode: click "Simulate Sandbox Paid" to complete.')
      return
    }

    setSandboxBusy(true)
    setSandboxStatusMsg('')
    try {
      const res = await fetchPaymentStatus(pendingOrder.orderCode)
      await onRefreshOrders()
      if (res.paymentStatus === 'paid') {
        setPendingOrder(null)
        setReceipt({ order: res.order, isDemo: false })
      } else {
        setPendingOrder(res.order)
        setSandboxStatusMsg(`Gateway status: ${res.paymentStatus.toUpperCase()}.`)
      }
    } catch (err) {
      setSandboxStatusMsg(
        err instanceof Error ? err.message : 'Could not refresh gateway status.',
      )
    } finally {
      setSandboxBusy(false)
    }
  }

  function handleCloseAll() {
    setReceipt(null)
    setPendingOrder(null)
    setSandboxStatusMsg('')
    setApiError('')
    setValidationError('')
    setCashInput(null)
    onClearInspectOrder()
    onClose()
  }

  const ctaLabel =
    paymentMethod === 'qris'
      ? `Generate QRIS Sandbox · $${total.toFixed(2)}`
      : paymentMethod === 'card'
        ? `Pay $${total.toFixed(2)} by Card`
        : `Record Cash Payment · $${total.toFixed(2)}`

  return (
    <div
      className="overlay-backdrop overlay-backdrop-center pay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-order-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseAll()
      }}
    >
      <div className="pay-modal">
        <div className="pay-modal-head">
          <div>
            <p className="pay-kicker">
              {displayedReceipt ? 'Payment Receipt' : 'Cairé Counter Checkout'}
            </p>
            <h2 id="payment-order-title" className="pay-title">
              {displayedReceipt
                ? `Order ${displayedReceipt.order.orderCode}`
                : 'Payment Order'}
            </h2>
          </div>

          <div className="pay-head-actions">
            <span className="pay-sync-label">
              {posConnected ? 'Sandbox API Connected' : 'Interactive Demo Mode'}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              className="icon-btn pay-close-btn"
              aria-label="Close payment order window"
              onClick={handleCloseAll}
            >
              <CloseIcon width={18} height={18} />
            </button>
          </div>
        </div>

        {/* STATE 0: PENDING SANDBOX GATEWAY PAYMENT */}
        {pendingOrder && pendingOrder.payment ? (
          <div className="pay-receipt-view" role="status" aria-live="polite">
            <div className="pay-receipt-banner">
              <QrIcon />
              <div>
                <h3>Awaiting Sandbox Payment ({pendingOrder.orderCode})</h3>
                <p>
                  Provider:{' '}
                  <strong>
                    {pendingOrder.payment.provider === 'midtrans_sandbox'
                      ? 'Midtrans Sandbox (Live API)'
                      : 'Sandbox Simulator (Midtrans-Compatible)'}
                  </strong>{' '}
                  · Trx ID: <strong>{pendingOrder.payment.gatewayTransactionId}</strong>
                </p>
              </div>
            </div>

            <div className="pay-receipt-sheet">
              <div className="pay-qris-panel">
                <div className="pay-qris-box">
                  {pendingOrder.payment.qrUrl ? (
                    <img
                      src={pendingOrder.payment.qrUrl}
                      alt={`Midtrans Sandbox QRIS for ${pendingOrder.orderCode}`}
                      width={164}
                      height={164}
                      className="pay-qris-svg"
                    />
                  ) : (
                    <DemoQrisSvg
                      seed={pendingOrder.payment.qrString ?? pendingOrder.orderCode}
                      amountLabel={`$${pendingOrder.total.toFixed(2)}`}
                    />
                  )}
                </div>

                <div className="pay-qris-info">
                  <p className="pay-qris-merchant">
                    <strong>{pendingOrder.paymentMethod.toUpperCase()}</strong> ·{' '}
                    {pendingOrder.customerName}
                  </p>
                  <p className="pay-qris-amount">
                    ${pendingOrder.total.toFixed(2)} (Rp{' '}
                    {pendingOrder.payment.grossAmountIdr.toLocaleString('id-ID')})
                  </p>
                  <p className="pay-disclaimer">
                    Complete payment in Midtrans Sandbox or use the simulator button
                    below to trigger a settlement webhook locally.
                  </p>
                  {pendingOrder.payment.redirectUrl && (
                    <a
                      href={pendingOrder.payment.redirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn pay-btn-secondary"
                    >
                      Open Midtrans Sandbox Page
                    </a>
                  )}
                </div>
              </div>

              {sandboxStatusMsg && (
                <p className="pay-receipt-note">{sandboxStatusMsg}</p>
              )}
            </div>

            <div className="pay-receipt-actions">
              <button
                type="button"
                className="btn pay-btn-ghost"
                disabled={sandboxBusy}
                onClick={() => handleSandboxAction('cancel')}
              >
                Cancel Order
              </button>
              {posConnected && !pendingOrder.orderCode.startsWith('DEMO-') && (
                <button
                  type="button"
                  className="btn pay-btn-ghost"
                  onClick={() => setAutoPollEnabled((prev) => !prev)}
                >
                  {autoPollEnabled ? 'Pause Auto-Check' : 'Resume Auto-Check'}
                </button>
              )}
              <button
                type="button"
                className="btn pay-btn-secondary"
                disabled={sandboxBusy}
                onClick={handleCheckSandboxStatus}
              >
                {sandboxBusy ? 'Checking...' : 'Check Payment Status'}
              </button>
              <button
                type="button"
                className="btn pay-btn-primary"
                disabled={sandboxBusy}
                onClick={() => handleSandboxAction('settle')}
              >
                {sandboxBusy ? 'Settling...' : 'Simulate Sandbox Paid'}
              </button>
            </div>
          </div>
        ) : displayedReceipt ? (
          <div className="pay-receipt-view" role="status" aria-live="polite">
            <div className="pay-receipt-banner">
              <CheckMarkIcon />
              <div>
                <h3>Payment recorded</h3>
                <p>
                  {displayedReceipt.isDemo
                    ? 'Saved in this browser session as a demo receipt.'
                    : 'Stored in PostgreSQL and queued for pickup.'}
                </p>
              </div>
            </div>

            <div className="pay-receipt-sheet">
              <div className="pay-receipt-meta">
                <div>
                  <span className="pay-meta-label">Order Code</span>
                  <strong className="pay-meta-val">{displayedReceipt.order.orderCode}</strong>
                </div>
                <div>
                  <span className="pay-meta-label">Customer</span>
                  <strong className="pay-meta-val">{displayedReceipt.order.customerName}</strong>
                </div>
                <div>
                  <span className="pay-meta-label">Payment</span>
                  <strong className="pay-meta-val">
                    {displayedReceipt.order.paymentMethod.toUpperCase()}
                  </strong>
                </div>
                <div>
                  <span className="pay-meta-label">Pickup Branch</span>
                  <strong className="pay-meta-val">
                    {receiptBranch
                      ? `${receiptBranch.city} · ${receiptBranch.district}`
                      : 'Main Counter'}
                  </strong>
                </div>
              </div>

              <hr className="pay-perforation" />

              <ul className="pay-receipt-lines">
                {displayedReceipt.order.items.map((item, idx) => (
                  <li key={`${item.id}-${idx}`} className="pay-receipt-line">
                    <div>
                      <span className="pay-line-name">
                        {item.quantity}x {item.name}
                      </span>
                      {item.customization && (
                        <span className="pay-line-sub">{item.customization}</span>
                      )}
                    </div>
                    <span className="pay-line-price">
                      ${(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>

              {displayedReceipt.order.notes && (
                <p className="pay-receipt-note">
                  <strong>Barista note:</strong> {displayedReceipt.order.notes}
                </p>
              )}

              <hr className="pay-perforation" />

              <dl className="pay-totals">
                <div className="pay-total-row">
                  <dt>Subtotal</dt>
                  <dd>${displayedReceipt.order.subtotal.toFixed(2)}</dd>
                </div>
                <div className="pay-total-row">
                  <dt>Sales Tax (8.875%)</dt>
                  <dd>${displayedReceipt.order.tax.toFixed(2)}</dd>
                </div>
                <div className="pay-total-row pay-total-grand">
                  <dt>Total Paid</dt>
                  <dd>${displayedReceipt.order.total.toFixed(2)}</dd>
                </div>
                {displayedReceipt.cashTendered !== undefined && (
                  <>
                    <div className="pay-total-row">
                      <dt>Cash Received</dt>
                      <dd>${displayedReceipt.cashTendered.toFixed(2)}</dd>
                    </div>
                    <div className="pay-total-row">
                      <dt>Change Due</dt>
                      <dd>${(displayedReceipt.cashChange ?? 0).toFixed(2)}</dd>
                    </div>
                  </>
                )}
              </dl>
            </div>

            <div className="pay-receipt-actions">
              <button
                type="button"
                className="btn pay-btn-secondary"
                onClick={() => window.print()}
              >
                <PrinterIcon />
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                className="btn pay-btn-primary"
                onClick={() => {
                  handleCloseAll()
                  onViewQueue()
                }}
              >
                View Order Queue
              </button>
              <button
                type="button"
                className="btn pay-btn-ghost"
                onClick={handleCloseAll}
              >
                Done
              </button>
            </div>
          </div>
        ) : cart.length === 0 ? (
          /* STATE 2: EMPTY STATE (R-27) */
          <div className="pay-empty-state">
            <h3>Your payment ticket has no items yet</h3>
            <p>
              Select a drink, pastry, or cafe pass from the menu to build an order
              and complete payment here.
            </p>
            <button
              type="button"
              className="btn pay-btn-primary"
              onClick={() => {
                handleCloseAll()
                onBrowseMenu()
              }}
            >
              Browse Menu
            </button>
          </div>
        ) : (
          /* STATE 3: CHECKOUT FORM + EDITORIAL TICKET */
          <form className="pay-grid" onSubmit={handleConfirmPayment} noValidate>
            <div className="pay-form-col">
              <section className="pay-block" aria-labelledby="pay-pickup-heading">
                <h3 id="pay-pickup-heading" className="pay-section-heading">
                  Order Details
                </h3>
                <div className="pay-field-grid">
                  <div className="pay-field">
                    <label htmlFor="pay-customer-name" className="pay-label">
                      Customer Name
                    </label>
                    <input
                      id="pay-customer-name"
                      type="text"
                      className="pay-input"
                      placeholder="Your name (optional)"
                      value={customerName}
                      onChange={(e) => onCustomerNameChange(e.target.value)}
                    />
                  </div>

                  <div className="pay-field">
                    <label htmlFor="pay-branch-select" className="pay-label">
                      Pickup Branch
                    </label>
                    <select
                      id="pay-branch-select"
                      className="pay-input"
                      value={pickupBranchId}
                      onChange={(e) => onPickupBranchChange(e.target.value)}
                    >
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.city} · {branch.district}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pay-field">
                  <label htmlFor="pay-order-notes" className="pay-label">
                    Barista Notes (optional)
                  </label>
                  <input
                    id="pay-order-notes"
                    type="text"
                    className="pay-input"
                    placeholder="Less ice, extra sleeve, etc."
                    maxLength={240}
                    value={orderNotes}
                    onChange={(e) => onOrderNotesChange(e.target.value)}
                  />
                </div>
              </section>

              <section className="pay-block" aria-labelledby="pay-method-heading">
                <h3 id="pay-method-heading" className="pay-section-heading">
                  Payment Method
                </h3>
                <div
                  className="pay-method-group"
                  role="radiogroup"
                  aria-labelledby="pay-method-heading"
                >
                  {(
                    [
                      { id: 'qris', label: 'QRIS', hint: 'Scan code', icon: <QrIcon /> },
                      { id: 'card', label: 'Card', hint: 'Debit or credit', icon: <CardIcon /> },
                      { id: 'cash', label: 'Cash', hint: 'Counter tender', icon: <CashIcon /> },
                    ] as const
                  ).map((option) => {
                    const selected = paymentMethod === option.id
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`pay-method-card${selected ? ' is-selected' : ''}`}
                        onClick={() => {
                          onPaymentMethodChange(option.id)
                          setValidationError('')
                          setApiError('')
                        }}
                      >
                        <span className="pay-method-icon">{option.icon}</span>
                        <span className="pay-method-text">
                          <strong>{option.label}</strong>
                          <span>{option.hint}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* QRIS PANEL */}
                {paymentMethod === 'qris' && (
                  <div className="pay-method-panel pay-qris-panel">
                    <div className="pay-qris-box">
                      <DemoQrisSvg
                        seed={`${pickupBranchId}-${total.toFixed(2)}-${cart.length}`}
                        amountLabel={`$${total.toFixed(2)}`}
                      />
                    </div>
                    <div className="pay-qris-info">
                      <p className="pay-qris-merchant">
                        <strong>Cairé Coffeehouse</strong> ·{' '}
                        {activeBranch ? activeBranch.district : 'Main Counter'}
                      </p>
                      <p className="pay-qris-amount">Amount due: ${total.toFixed(2)}</p>
                      <p className="pay-disclaimer">
                        Demo QRIS preview for testing. No live payment gateway is
                        connected.
                      </p>
                      <label htmlFor="pay-qris-confirm" className="pay-checkbox-row">
                        <input
                          id="pay-qris-confirm"
                          type="checkbox"
                          checked={qrisScanned}
                          onChange={(e) => {
                            setQrisScanned(e.target.checked)
                            setValidationError('')
                          }}
                        />
                        <span>Customer has completed the QRIS scan</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* CARD PANEL */}
                {paymentMethod === 'card' && (
                  <div className="pay-method-panel">
                    <p className="pay-disclaimer">
                      Demo terminal validation only. No real card is charged or
                      stored.
                    </p>
                    <div className="pay-field">
                      <label htmlFor="pay-card-holder" className="pay-label">
                        Cardholder Name
                      </label>
                      <input
                        id="pay-card-holder"
                        type="text"
                        autoComplete="cc-name"
                        className="pay-input"
                        placeholder="Name on card"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                      />
                    </div>
                    <div className="pay-field">
                      <label htmlFor="pay-card-number" className="pay-label">
                        Card Number
                      </label>
                      <input
                        id="pay-card-number"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        className="pay-input pay-input-mono"
                        placeholder="0000 0000 0000 0000"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      />
                    </div>
                    <div className="pay-field-grid">
                      <div className="pay-field">
                        <label htmlFor="pay-card-expiry" className="pay-label">
                          Expiry (MM/YY)
                        </label>
                        <input
                          id="pay-card-expiry"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          className="pay-input pay-input-mono"
                          placeholder="08/28"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        />
                      </div>
                      <div className="pay-field">
                        <label htmlFor="pay-card-cvc" className="pay-label">
                          Security Code (CVC)
                        </label>
                        <input
                          id="pay-card-cvc"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          className="pay-input pay-input-mono"
                          placeholder="123"
                          maxLength={4}
                          value={cardCvc}
                          onChange={(e) =>
                            setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* CASH PANEL */}
                {paymentMethod === 'cash' && (
                  <div className="pay-method-panel">
                    <div className="pay-field">
                      <label htmlFor="pay-cash-received" className="pay-label">
                        Cash Received (USD)
                      </label>
                      <input
                        id="pay-cash-received"
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        className="pay-input pay-input-mono"
                        value={displayCashInput}
                        onChange={(e) => {
                          setCashInput(e.target.value)
                          setValidationError('')
                        }}
                      />
                    </div>

                    <div className="pay-quick-tenders" aria-label="Quick cash tender amounts">
                      {[
                        { label: 'Exact', value: total },
                        { label: '$10', value: 10 },
                        { label: '$20', value: 20 },
                        { label: '$50', value: 50 },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          className="pay-tender-chip"
                          onClick={() => {
                            setCashInput(preset.value.toFixed(2))
                            setValidationError('')
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <div
                      className={`pay-change-readout${cashShortfall ? ' is-short' : ''}`}
                      role="status"
                      aria-live="polite"
                    >
                      {cashShortfall ? (
                        <>
                          <span>Remaining balance</span>
                          <strong>${Math.abs(cashChange).toFixed(2)} short</strong>
                        </>
                      ) : (
                        <>
                          <span>Change due to customer</span>
                          <strong>${Math.max(0, cashChange).toFixed(2)}</strong>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </section>

              {validationError && (
                <div className="pay-alert" role="alert">
                  <strong>Check payment details:</strong> {validationError}
                </div>
              )}

              {apiError && (
                <div className="pay-alert pay-alert-server" role="alert">
                  <p>
                    <strong>POS server unavailable:</strong> {apiError}
                  </p>
                  <div className="pay-alert-actions">
                    <button
                      type="submit"
                      className="btn pay-btn-secondary"
                      disabled={submitting}
                    >
                      Retry Server Payment
                    </button>
                    <button
                      type="button"
                      className="btn pay-btn-primary"
                      onClick={handleLocalDemoFallback}
                    >
                      Save as Local Demo Receipt
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: EDITORIAL TICKET SUMMARY */}
            <aside className="pay-ticket-col" aria-label="Order summary ticket">
              <div className="pay-ticket-card">
                <div className="pay-ticket-head">
                  <h3>Order Ticket</h3>
                  <span>
                    {cart.reduce((s, e) => s + e.quantity, 0)} item
                    {cart.reduce((s, e) => s + e.quantity, 0) === 1 ? '' : 's'}
                  </span>
                </div>

                <ul className="pay-ticket-items">
                  {cart.map((entry) => (
                    <li key={entry.id} className="pay-ticket-item">
                      <img
                        src={entry.image}
                        alt={entry.imageAlt}
                        width={48}
                        height={48}
                        className="pay-ticket-thumb"
                      />
                      <div className="pay-ticket-item-body">
                        <p className="pay-ticket-item-name">{entry.name}</p>
                        <p className="pay-ticket-item-sub">{entry.subtitle}</p>
                        <div className="pay-ticket-item-controls">
                          <button
                            type="button"
                            className="pay-qty-btn"
                            aria-label={`Decrease quantity of ${entry.name}`}
                            onClick={() => onUpdateQuantity(entry.id, -1)}
                          >
                            -
                          </button>
                          <span className="pay-qty-count">{entry.quantity}</span>
                          <button
                            type="button"
                            className="pay-qty-btn"
                            aria-label={`Increase quantity of ${entry.name}`}
                            onClick={() => onUpdateQuantity(entry.id, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <span className="pay-ticket-item-price">
                        ${(entry.price * entry.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                <hr className="pay-perforation" />

                <dl className="pay-totals">
                  <div className="pay-total-row">
                    <dt>Subtotal</dt>
                    <dd>${subtotal.toFixed(2)}</dd>
                  </div>
                  <div className="pay-total-row">
                    <dt>Sales Tax (8.875%)</dt>
                    <dd>${tax.toFixed(2)}</dd>
                  </div>
                  <div className="pay-total-row pay-total-grand">
                    <dt>Total Due</dt>
                    <dd>${total.toFixed(2)}</dd>
                  </div>
                </dl>

                <button
                  type="submit"
                  className="btn pay-btn-primary pay-submit-btn"
                  disabled={submitting}
                >
                  {submitting ? 'Recording payment...' : ctaLabel}
                </button>

                {submitting && (
                  <p className="pay-loading-note" role="status" aria-live="polite">
                    Sending order ticket to POS server...
                  </p>
                )}
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  )
}
