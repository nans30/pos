import { useEffect, useState } from 'react'
import { BrandEmblem } from './Icons'

interface BrewLoaderProps {
  onComplete: () => void
  selectedDrinkId: string
  onSelectDrink: (drinkId: string) => void
}

const QUICK_PICKS = [
  { id: 'mocha-frapp', label: 'Mocha' },
  { id: 'caramel-latte', label: 'Caramel' },
  { id: 'hazelnut-brew', label: 'Hazelnut' },
]

function getBrewStage(progress: number): string {
  if (progress < 32) return 'Grinding small-batch arabica...'
  if (progress < 66) return 'Blending chilled micro-ice...'
  if (progress < 98) return 'Finishing whipped cream pour...'
  return 'Your cup is ready.'
}

export function BrewLoader({
  onComplete,
  selectedDrinkId,
  onSelectDrink,
}: BrewLoaderProps) {
  const [progress, setProgress] = useState<number>(0)
  const [exiting, setExiting] = useState<boolean>(false)
  const [boosting, setBoosting] = useState<boolean>(false)

  // Auto-fill timer (smooth ~2.4s default; faster when user clicks/taps to pour)
  useEffect(() => {
    if (exiting) return
    if (progress >= 100) {
      const doneTimer = window.setTimeout(() => {
        setExiting(true)
        window.setTimeout(onComplete, 520)
      }, 260)
      return () => window.clearTimeout(doneTimer)
    }

    const tick = window.setInterval(() => {
      setProgress((prev) => Math.min(100, prev + 2))
    }, 48)
    return () => window.clearInterval(tick)
  }, [progress, exiting, onComplete])

  function handleBoostPour() {
    if (exiting) return
    setBoosting(true)
    setProgress((prev) => Math.min(100, prev + 16))
    window.setTimeout(() => setBoosting(false), 180)
  }

  function handleSkip() {
    if (exiting) return
    setProgress(100)
    setExiting(true)
    window.setTimeout(onComplete, 420)
  }

  // SVG liquid clip height (y=152 empty -> y=44 full)
  const liquidTop = 152 - (progress / 100) * 108

  return (
    <div
      className={`brew-loader${exiting ? ' is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Preparing Starbucks storefront"
    >
      <div className="brew-loader-top">
        <div className="brew-brand-row">
          <BrandEmblem width={34} height={34} />
          <span className="brew-brand-name">STARBUCKS</span>
        </div>

        <button type="button" className="brew-skip-btn" onClick={handleSkip}>
          Skip Intro
        </button>
      </div>

      <div className="brew-loader-center">
        <button
          type="button"
          className={`brew-cup-trigger${boosting ? ' is-boosting' : ''}`}
          aria-label="Tap cup to pour faster"
          onClick={handleBoostPour}
        >
          <svg
            viewBox="0 0 160 200"
            className="brew-cup-svg"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="brew-cup-clip">
                <path d="M36 52H124L114 166C113.5 171.5 108.8 176 103 176H57C51.2 176 46.5 171.5 46 166L36 52Z" />
              </clipPath>
            </defs>

            {/* Green Straw */}
            <rect
              x="76"
              y="10"
              width="8"
              height="52"
              rx="4"
              fill="#076653"
              transform="rotate(7 80 36)"
            />

            {/* Dome Lid */}
            <path
              d="M36 52C36 28 56 18 80 18C104 18 124 28 124 52"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
            />

            {/* Animated Rising Coffee Liquid */}
            <g clipPath="url(#brew-cup-clip)">
              <rect
                x="30"
                y={liquidTop}
                width="100"
                height="140"
                fill="#076653"
                className="brew-liquid-rect"
              />
              <path
                d={`M20 ${liquidTop} Q50 ${liquidTop - 7} 80 ${liquidTop} T140 ${liquidTop} L140 185 L20 185 Z`}
                fill="#E3EF26"
                opacity="0.35"
                className="brew-liquid-wave"
              />
            </g>

            {/* Cup Outline */}
            <path
              d="M36 52H124L114 166C113.5 171.5 108.8 176 103 176H57C51.2 176 46.5 171.5 46 166L36 52Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            {/* Rim */}
            <rect x="30" y="48" width="100" height="8" rx="4" fill="currentColor" />

            {/* Center Emblem Dot */}
            <circle cx="80" cy="114" r="16" fill="#06231D" stroke="#E3EF26" strokeWidth="2.5" />
            <path
              d="M80 105L82 110.5L87.5 111L83.2 114.6L84.6 120L80 117L75.4 120L76.8 114.6L72.5 111L78 110.5L80 105Z"
              fill="#FFFDEE"
            />
          </svg>
          <span className="brew-tap-hint">Tap cup to pour faster</span>
        </button>

        <p className="brew-percent" aria-live="polite">
          {String(progress).padStart(2, '0')}%
        </p>
        <p className="brew-stage-text">{getBrewStage(progress)}</p>

        <div className="brew-progress-track" aria-hidden="true">
          <div
            className="brew-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="brew-picks" role="group" aria-label="Choose your starting drink">
          <span className="brew-picks-label">Pick your starting pour:</span>
          <div className="brew-picks-row">
            {QUICK_PICKS.map((pick) => {
              const active = selectedDrinkId === pick.id
              return (
                <button
                  key={pick.id}
                  type="button"
                  className={`brew-pick-pill${active ? ' is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => {
                    onSelectDrink(pick.id)
                    handleBoostPour()
                  }}
                >
                  {pick.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="brew-loader-checker" aria-hidden="true" />
    </div>
  )
}
