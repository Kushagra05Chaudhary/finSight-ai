/**
 * FinSight AI — Forgot Password Page (UI Only — Coming Soon)
 */

import { Link }        from 'react-router-dom'
import { TrendingUp, Mail, ArrowLeft } from 'lucide-react'
import BrandPanel from '../components/ui/BrandPanel'
import './auth.css'

export default function ForgotPasswordPage() {
  return (
    <div className="auth-page">
      <BrandPanel
        headline={<>Account recovery<br /><span>made easy.</span></>}
        subtext="We'll send a secure reset link to your registered email address."
        features={[
          { icon: '📧', title: 'Email Reset',   text: 'Check your inbox for a secure reset link' },
          { icon: '⏱️', title: 'Quick & Easy', text: 'Back to your account in under 2 minutes' },
          { icon: '🔒', title: 'Stays Secure',  text: 'Your existing data is always protected' },
        ]}
      />

      <div className="auth-page__form">
        <div className="auth-form-card">
          {/* Mobile logo */}
          <div className="auth-mobile-logo">
            <div className="auth-brand__logo-icon" style={{ width: 36, height: 36 }}>
              <TrendingUp size={18} color="#fff" />
            </div>
            <span className="auth-brand__logo-text">FinSight <span>AI</span></span>
          </div>

          <div className="auth-form-card__header">
            <div className="coming-soon-badge">🚧 Coming Soon</div>
            <h1 className="auth-form-card__title" style={{ marginTop: 'var(--space-4)' }}>
              Forgot password?
            </h1>
            <p className="auth-form-card__subtitle">
              Password reset via email is on our roadmap and will be available soon.
            </p>
          </div>

          {/* Informational banner */}
          <div className="alert alert-info" style={{ marginBottom: 'var(--space-6)' }}>
            <Mail size={18} style={{ flexShrink: 0 }} />
            <span>
              This feature is currently under development. In the meantime, contact support
              or create a new account.
            </span>
          </div>

          {/* Disabled form preview */}
          <div style={{ opacity: 0.45, pointerEvents: 'none' }}>
            <div className="form-field" style={{ marginBottom: 'var(--space-5)' }}>
              <label className="form-label">Email address</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                disabled
              />
            </div>
            <button className="btn btn-primary btn-block btn-lg" disabled>
              <Mail size={18} />
              Send reset link
            </button>
          </div>

          <div className="auth-form__footer">
            <Link
              to="/login"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-brand-primary-light)', textDecoration: 'none' }}
            >
              <ArrowLeft size={15} />
              Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
