import { useEffect, useRef } from 'react'

interface CraftInteractiveBgProps {
  theme: 'dark' | 'light'
}

interface FloatingNode {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  angle: number
  vAngle: number
  kind: 'bean' | 'ring' | 'leaf'
}

export function CraftInteractiveBg({ theme }: CraftInteractiveBgProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let rafId = 0

    const pointer = { x: -9999, y: -9999, active: false }
    const nodes: FloatingNode[] = []

    function initNodes(w: number, h: number) {
      nodes.length = 0
      const count = w < 640 ? 14 : 24
      const kinds: FloatingNode['kind'][] = ['bean', 'ring', 'leaf']
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.28,
          size: 10 + Math.random() * 14,
          angle: Math.random() * Math.PI * 2,
          vAngle: (Math.random() - 0.5) * 0.008,
          kind: kinds[i % kinds.length],
        })
      }
    }

    function resize() {
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (nodes.length === 0) initNodes(width, height)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const parent = canvas.parentElement
    function onPointerMove(e: PointerEvent) {
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = true
    }
    function onPointerLeave() {
      pointer.active = false
    }

    parent?.addEventListener('pointermove', onPointerMove, { passive: true })
    parent?.addEventListener('pointerleave', onPointerLeave, { passive: true })

    function draw() {
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)

      const isLight = theme === 'light'
      const beanFill = isLight ? 'rgba(34, 79, 16, 0.14)' : 'rgba(226, 251, 206, 0.12)'
      const beanCrease = isLight ? 'rgba(244, 243, 248, 0.9)' : 'rgba(12, 52, 44, 0.9)'
      const ringStroke = isLight ? 'rgba(34, 79, 16, 0.13)' : 'rgba(226, 251, 206, 0.13)'
      const leafFill = isLight ? 'rgba(76, 133, 46, 0.16)' : 'rgba(147, 204, 150, 0.14)'
      const linkStroke = isLight ? 'rgba(34, 79, 16, 0.08)' : 'rgba(226, 251, 206, 0.09)'

      // Subtle pointer spotlight
      if (pointer.active) {
        const spot = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          8,
          pointer.x,
          pointer.y,
          170,
        )
        spot.addColorStop(
          0,
          isLight ? 'rgba(176, 228, 84, 0.20)' : 'rgba(226, 251, 206, 0.10)',
        )
        spot.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = spot
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, 170, 0, Math.PI * 2)
        ctx.fill()
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]

        if (!reducedMotion) {
          if (pointer.active) {
            const dx = n.x - pointer.x
            const dy = n.y - pointer.y
            const dist = Math.hypot(dx, dy)
            if (dist > 1 && dist < 150) {
              const force = (1 - dist / 150) * 0.45
              n.vx += (dx / dist) * force
              n.vy += (dy / dist) * force
            }
          }

          n.vx *= 0.985
          n.vy *= 0.985
          // Keep gentle drift
          if (Math.hypot(n.vx, n.vy) < 0.16) {
            n.vx += (Math.random() - 0.5) * 0.04
            n.vy += (Math.random() - 0.5) * 0.04
          }

          n.x += n.vx
          n.y += n.vy
          n.angle += n.vAngle

          if (n.x < -30) n.x = width + 30
          if (n.x > width + 30) n.x = -30
          if (n.y < -30) n.y = height + 30
          if (n.y > height + 30) n.y = -30
        }

        // Subtle interactive connection lines near pointer
        if (pointer.active) {
          const pd = Math.hypot(n.x - pointer.x, n.y - pointer.y)
          if (pd < 175) {
            ctx.strokeStyle = linkStroke
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(n.x, n.y)
            ctx.lineTo(pointer.x, pointer.y)
            ctx.stroke()
          }
        }

        ctx.save()
        ctx.translate(n.x, n.y)
        ctx.rotate(n.angle)

        if (n.kind === 'bean') {
          ctx.fillStyle = beanFill
          ctx.beginPath()
          ctx.ellipse(0, 0, n.size, n.size * 0.68, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = beanCrease
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(-n.size * 0.68, 0)
          ctx.quadraticCurveTo(0, -n.size * 0.26, n.size * 0.68, 0)
          ctx.stroke()
        } else if (n.kind === 'ring') {
          ctx.strokeStyle = ringStroke
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(0, 0, n.size * 0.85, 0, Math.PI * 2)
          ctx.stroke()
        } else {
          ctx.fillStyle = leafFill
          ctx.beginPath()
          ctx.moveTo(-n.size * 0.8, 0)
          ctx.quadraticCurveTo(0, -n.size * 0.9, n.size * 0.8, 0)
          ctx.quadraticCurveTo(0, n.size * 0.9, -n.size * 0.8, 0)
          ctx.fill()
        }

        ctx.restore()
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw)
      }
    }

    draw()

    return () => {
      window.cancelAnimationFrame(rafId)
      ro.disconnect()
      parent?.removeEventListener('pointermove', onPointerMove)
      parent?.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [theme])

  return <canvas ref={canvasRef} className="craft-interactive-canvas" aria-hidden="true" />
}
