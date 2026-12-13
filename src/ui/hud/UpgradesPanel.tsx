import { useEffect, useRef } from 'react'
import type { GameState, UpgradeId } from '../../domain/types'
import { UPGRADES, type BuyResult } from '../../domain/upgrades'
import { useI18n } from '../i18n/LocaleProvider'

interface UpgradesPanelProps {
  state: GameState
  onBuy: (id: UpgradeId) => BuyResult
  onClose: () => void
}

/** Shop for one-time upgrades paid with coins. */
export function UpgradesPanel({ state, onBuy, onClose }: UpgradesPanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const { t } = useI18n()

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
            <h2 id="shop-title">{t.shop.title}</h2>
            <p className="cv__title">{t.shop.coins(coins)}</p>
          </div>
          <button ref={closeRef} type="button" className="btn" onClick={onClose} aria-label={t.shop.close}>
            X
          </button>
        </header>
        <ul className="shop__list">
          {UPGRADES.map((upgrade) => {
            const owned = state.upgrades.includes(upgrade.id)
            const affordable = coins >= upgrade.cost
            const text = t.upgrades[upgrade.id]
            return (
              <li key={upgrade.id} className={`shop__item${owned ? ' shop__item--owned' : ''}`}>
                <div>
                  <h3 className="shop__name">{text.name}</h3>
                  <p className="shop__desc">{text.description}</p>
                </div>
                {owned ? (
                  <span className="shop__owned">{t.shop.owned}</span>
                ) : (
                  <button
                    type="button"
                    className="btn shop__buy"
                    disabled={!affordable}
                    onClick={() => onBuy(upgrade.id)}
                    aria-label={t.shop.buy(text.name, upgrade.cost)}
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
