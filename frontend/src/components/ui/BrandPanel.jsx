/**
 * FinSight AI — BrandPanel
 * Reusable left panel shown on auth pages.
 */

import { TrendingUp } from 'lucide-react'

export default function BrandPanel({ headline, subtext, features = [] }) {
  return (
    <aside className="auth-page__brand">
      <div className="auth-brand__blob auth-brand__blob--1" />
      <div className="auth-brand__blob auth-brand__blob--2" />

      {/* Top section */}
      <div className="auth-brand__top">
        {/* Logo */}
        <div className="auth-brand__logo">
          <div className="auth-brand__logo-icon">
            <TrendingUp size={22} color="#fff" />
          </div>
          <span className="auth-brand__logo-text">
            FinSight <span>AI</span>
          </span>
        </div>

        {/* Headline */}
        <h2 className="auth-brand__headline">{headline}</h2>
        <p className="auth-brand__subtext">{subtext}</p>
      </div>

      {/* Feature cards */}
      <div className="auth-brand__features">
        {features.map((f, i) => (
          <div key={i} className="auth-brand__feature">
            <div className="auth-brand__feature-icon">{f.icon}</div>
            <div className="auth-brand__feature-text">
              <strong>{f.title}</strong>
              {f.text}
            </div>
          </div>
        ))}
      </div>
    </aside>
  )
}
