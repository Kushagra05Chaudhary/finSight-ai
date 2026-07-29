/**
 * FinSight AI — Register Page
 */

import { useState, useMemo }     from 'react'
import { Link, useNavigate }     from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm }               from 'react-hook-form'
import { Eye, EyeOff, UserPlus, TrendingUp, CheckCircle2, XCircle } from 'lucide-react'

import { registerUser, selectAuthLoading, selectAuthError, clearError } from '../store/authSlice'
import BrandPanel from '../components/ui/BrandPanel'
import './auth.css'

// ── Password strength ──────────────────────────────────────────
function getStrength(pw) {
  let score = 0
  if (!pw) return 0
  if (pw.length >= 8)                  score++
  if (/[A-Z]/.test(pw))               score++
  if (/[0-9]/.test(pw))               score++
  if (/[^A-Za-z0-9]/.test(pw))        score++
  return score   // 0–4
}

function StrengthBar({ password }) {
  const strength = getStrength(password)
  const labels   = ['', 'Weak', 'Fair', 'Good', 'Strong']
  const colors   = ['', '--weak', '--medium', '--medium', '--strong']

  return (
    <div>
      <div className="password-strength">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`password-strength__bar${i <= strength ? colors[strength] : ''}`}
          />
        ))}
      </div>
      {password && (
        <p style={{ fontSize: '0.75rem', marginTop: '4px', color: 'var(--color-text-muted)' }}>
          Strength: <strong style={{ color: 'var(--color-text-secondary)' }}>{labels[strength]}</strong>
        </p>
      )}
    </div>
  )
}

// ── Requirement row ────────────────────────────────────────────
function Req({ ok, text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: ok ? 'var(--color-brand-accent-light)' : 'var(--color-text-muted)' }}>
      {ok ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
      {text}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
export default function RegisterPage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const loading   = useSelector(selectAuthLoading)
  const authError = useSelector(selectAuthError)

  const [showPw,        setShowPw]        = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)
  const [success,       setSuccess]       = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  const password = watch('password', '')
  const reqs = useMemo(() => ({
    length:  password.length >= 8,
    upper:   /[A-Z]/.test(password),
    number:  /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  }), [password])

  const onSubmit = async (data) => {
    dispatch(clearError())
    const result = await dispatch(registerUser({
      full_name:        data.full_name,
      email:            data.email,
      password:         data.password,
      confirm_password: data.confirm_password,
    }))
    if (registerUser.fulfilled.match(result)) {
      setSuccess(true)
      setTimeout(() => navigate('/dashboard'), 1500)
    }
  }

  // Flatten API errors
  const getFieldError = (field) => {
    if (!authError?.errors?.[field]) return null
    const val = authError.errors[field]
    return Array.isArray(val) ? val[0] : val
  }
  const getGeneralError = () => {
    if (!authError) return null
    if (authError.errors?.non_field_errors) return authError.errors.non_field_errors[0]
    if (authError.message) return authError.message
    return null
  }

  if (success) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--gradient-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CheckCircle2 size={32} color="#fff" />
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700 }}>Account created!</h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>Redirecting to your dashboard…</p>
        <div className="spinner spinner--brand" style={{ width: 28, height: 28 }} />
      </div>
    )
  }

  return (
    <div className="auth-page">
      <BrandPanel
        headline={<>Start your financial<br /><span>journey today.</span></>}
        subtext="Join thousands of people who use FinSight AI to take control of their money."
        features={[
          { icon: '🎯', title: 'Set Budget Goals',    text: 'Create smart budgets that actually work' },
          { icon: '📈', title: 'Track Investments',   text: 'Monitor your portfolio in real time' },
          { icon: '🔔', title: 'Bill Reminders',      text: 'Never miss a payment again' },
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
            <div className="auth-form-card__badge">✨ Free Account</div>
            <h1 className="auth-form-card__title">Create account</h1>
            <p className="auth-form-card__subtitle">Fill in your details to get started</p>
          </div>

          {/* General API error */}
          {getGeneralError() && (
            <div className="alert alert-error" style={{ marginBottom: 'var(--space-5)' }}>
              <span>⚠️</span>
              <span>{getGeneralError()}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Full name */}
            <div className="form-field">
              <label className="form-label" htmlFor="reg-name">Full name</label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="Aarav Sharma"
                className={`form-input${errors.full_name || getFieldError('full_name') ? ' form-input--error' : ''}`}
                {...register('full_name', {
                  required: 'Full name is required.',
                  minLength: { value: 2, message: 'Name must be at least 2 characters.' },
                  pattern: { value: /^[A-Za-z\s\-'.]+$/, message: "Name may only contain letters, spaces, hyphens, apostrophes and periods." },
                })}
              />
              {(errors.full_name || getFieldError('full_name')) && (
                <span className="form-error">{errors.full_name?.message || getFieldError('full_name')}</span>
              )}
            </div>

            {/* Email */}
            <div className="form-field">
              <label className="form-label" htmlFor="reg-email">Email address</label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={`form-input${errors.email || getFieldError('email') ? ' form-input--error' : ''}`}
                {...register('email', {
                  required: 'Email is required.',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Please enter a valid email.' },
                })}
              />
              {(errors.email || getFieldError('email')) && (
                <span className="form-error">{errors.email?.message || getFieldError('email')}</span>
              )}
            </div>

            {/* Password */}
            <div className="form-field">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <div className="form-input-wrapper">
                <input
                  id="reg-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min 8 characters"
                  className={`form-input${errors.password || getFieldError('password') ? ' form-input--error' : ''}`}
                  {...register('password', {
                    required: 'Password is required.',
                    minLength: { value: 8, message: 'Password must be at least 8 characters.' },
                  })}
                />
                <button type="button" className="form-input-suffix" onClick={() => setShowPw(v => !v)}>
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <StrengthBar password={password} />
              {password && (
                <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', marginTop: '4px' }}>
                  <Req ok={reqs.length}  text="8+ chars" />
                  <Req ok={reqs.upper}   text="Uppercase" />
                  <Req ok={reqs.number}  text="Number" />
                  <Req ok={reqs.special} text="Symbol" />
                </div>
              )}
              {(errors.password || getFieldError('password')) && (
                <span className="form-error">{errors.password?.message || getFieldError('password')}</span>
              )}
            </div>

            {/* Confirm password */}
            <div className="form-field">
              <label className="form-label" htmlFor="reg-confirm">Confirm password</label>
              <div className="form-input-wrapper">
                <input
                  id="reg-confirm"
                  type={showConfirmPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  className={`form-input${errors.confirm_password ? ' form-input--error' : ''}`}
                  {...register('confirm_password', {
                    required: 'Please confirm your password.',
                    validate: (val) => val === password || 'Passwords do not match.',
                  })}
                />
                <button type="button" className="form-input-suffix" onClick={() => setShowConfirmPw(v => !v)}>
                  {showConfirmPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirm_password && (
                <span className="form-error">{errors.confirm_password.message}</span>
              )}
            </div>

            <button
              id="register-submit"
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={loading}
            >
              {loading
                ? <><div className="spinner" /><span>Creating account…</span></>
                : <><UserPlus size={18} /><span>Create account</span></>
              }
            </button>
          </form>

          <div className="auth-form__footer">
            Already have an account?{' '}
            <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
