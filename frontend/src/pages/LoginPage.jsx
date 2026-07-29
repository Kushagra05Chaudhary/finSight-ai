/**
 * FinSight AI — Login Page
 */

import { useState }              from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector }       from 'react-redux'
import { useForm }               from 'react-hook-form'
import { Eye, EyeOff, TrendingUp, LogIn } from 'lucide-react'

import { loginUser, selectAuthLoading, selectAuthError, clearError } from '../store/authSlice'
import BrandPanel                from '../components/ui/BrandPanel'
import './auth.css'

export default function LoginPage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const location  = useLocation()
  const loading   = useSelector(selectAuthLoading)
  const authError = useSelector(selectAuthError)

  const [showPassword, setShowPassword] = useState(false)

  const from = location.state?.from?.pathname || '/dashboard'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  const onSubmit = async (data) => {
    dispatch(clearError())
    const result = await dispatch(loginUser(data))
    if (loginUser.fulfilled.match(result)) {
      navigate(from, { replace: true })
    }
  }

  const getErrorMessage = () => {
    if (!authError) return null
    if (authError.detail) return authError.detail
    if (authError.message) return authError.message
    if (authError.non_field_errors) return authError.non_field_errors[0]
    return 'Invalid email or password. Please try again.'
  }

  return (
    <div className="auth-page">
      {/* ── Left: brand panel ───────────────────────────── */}
      <BrandPanel
        headline={<>Manage your finances<br /><span>intelligently.</span></>}
        subtext="Track expenses, plan budgets, and grow your wealth with AI-powered insights."
        features={[
          { icon: '📊', title: 'Smart Analytics', text: 'Real-time insights into your spending habits' },
          { icon: '🤖', title: 'AI Insights',     text: 'Personalised recommendations to save more' },
          { icon: '🔒', title: 'Bank-grade Security', text: 'Your data is always encrypted and private' },
        ]}
      />

      {/* ── Right: form panel ───────────────────────────── */}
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
            <div className="auth-form-card__badge">🔐 Secure Login</div>
            <h1 className="auth-form-card__title">Welcome back</h1>
            <p className="auth-form-card__subtitle">
              Sign in to your account to continue
            </p>
          </div>

          {/* API error banner */}
          {authError && (
            <div className="alert alert-error" style={{ marginBottom: 'var(--space-5)' }}>
              <span>⚠️</span>
              <span>{getErrorMessage()}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Email */}
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={`form-input${errors.email ? ' form-input--error' : ''}`}
                {...register('email', {
                  required: 'Email is required.',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Please enter a valid email address.',
                  },
                })}
              />
              {errors.email && (
                <span className="form-error">{errors.email.message}</span>
              )}
            </div>

            {/* Password */}
            <div className="form-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" htmlFor="login-password" style={{ margin: 0 }}>
                  Password
                </label>
                <Link to="/forgot-password" className="auth-form__link" style={{ fontSize: '0.8125rem' }}>
                  Forgot password?
                </Link>
              </div>
              <div className="form-input-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`form-input${errors.password ? ' form-input--error' : ''}`}
                  {...register('password', {
                    required: 'Password is required.',
                    minLength: { value: 8, message: 'Password must be at least 8 characters.' },
                  })}
                />
                <button
                  type="button"
                  className="form-input-suffix"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <span className="form-error">{errors.password.message}</span>
              )}
            </div>

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={loading}
            >
              {loading ? (
                <><div className="spinner" /><span>Signing in…</span></>
              ) : (
                <><LogIn size={18} /><span>Sign in</span></>
              )}
            </button>
          </form>

          <div className="auth-form__footer">
            Don&apos;t have an account?{' '}
            <Link to="/register">Create one free</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
