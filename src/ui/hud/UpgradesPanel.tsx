import { useEffect, useRef } from 'react'
import type { GameState, UpgradeId } from '../../domain/types'
import { UPGRADES, type BuyResult } from '../../domain/upgrades'

interface UpgradesPanelProps {
  state: GameState
  onBuy: (id: UpgradeId) => BuyResult
  onClose: () => void
}

/** Shop for one-time upgrades paid with coins. */
export function UpgradesPanel({ state, onBuy, onClose }: UpgradesPanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const coins = Math.floor(state.money)

  return (
    <div className="overlay" onClick={onClose}>
      <article
        className="panel cv shop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="cv__header">
          <div>
            <h2 id="shop-title">Upgrades</h2>
            <p className="cv__title">Coins: {coins}</p>
          </div>
          <button ref={closeRef} type="button" className="btn" onClick={onClose} aria-label="Close upgrades">
            X
          </button>
        </header>
        <ul className="shop__list">
          {UPGRADES.map((upgrade) => {
            const owned = state.upgrades.includes(upgrade.id)
            const affordable = coins >= upgrade.cost
            return (
              <li key={upgrade.id} className={`shop__item${owned ? ' shop__item--owned' : ''}`}>
                <div>
                  <h3 className="shop__name">{upgrade.name}</h3>
                  <p className="shop__desc">{upgrade.description}</p>
                </div>
                {owned ? (
                  <span className="shop__owned">Owned</span>
                ) : (
                  <button
                    type="button"
                    className="btn shop__buy"
                    disabled={!affordable}
                    onClick={() => onBuy(upgrade.id)}
                    aria-label={`Buy ${upgrade.name} for ${upgrade.cost} coins`}
                  >
                    {upgrade.cost}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </article>
    </div>
  )
}
