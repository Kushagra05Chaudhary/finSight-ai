/**
 * FinSight AI — StatCard Component
 * Displays key metrics with percentage comparison badges.
 */

import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import "./StatCard.css"

export default function StatCard({ title, amount, currency = "INR", changePct, icon: Icon, color = "brand", subtitle }) {
  const isPositive = changePct > 0
  const isNegative = changePct < 0

  return (
    <div className={`stat-card stat-card--${color}`}>
      <div className="stat-card__top">
        <span className="stat-card__title">{title}</span>
        {Icon && (
          <div className="stat-card__icon">
            <Icon size={18} />
          </div>
        )}
      </div>

      <div className="stat-card__value">
        <span className="stat-card__currency">{currency}</span>
        {Number(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>

      <div className="stat-card__footer">
        {changePct !== undefined && changePct !== null ? (
          <span className={`stat-card__badge ${isPositive ? "stat-card__badge--up" : isNegative ? "stat-card__badge--down" : ""}`}>
            {isPositive ? <TrendingUp size={13} /> : isNegative ? <TrendingDown size={13} /> : <Minus size={13} />}
            {isPositive ? `+${changePct}%` : `${changePct}%`}
            <span className="stat-card__badge-sub"> vs prev period</span>
          </span>
        ) : subtitle ? (
          <span className="stat-card__sub">{subtitle}</span>
        ) : null}
      </div>
    </div>
  )
}
