/**
 * FinSight AI — Settings Page
 * Theme preference + Change Password form.
 */

import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import {
  Settings,
  Palette,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'

import {
  changePassword,
  updateProfile,
  selectUser,
  selectAuthLoading,
  selectAuthError,
  clearError,
} from '../store/authSlice'
import './SettingsPage.css'

// ── Theme selector card ─────────────────────────────────────────
function ThemeSelector() {
  const dispatch = useDispatch()
  const user     = useSelector(selectUser)
  const loading  = useSelector(selectAuthLoading)
  const [active, setActive] = useState(user?.theme ?? 'system')
  const [saved,  setSaved]  = useState(false)

  useEffect(() => {
    if (user?.theme) setActive(user.theme)
  }, [user])

  const handleSave = async () => {
    setSaved(false)
    const result = await dispatch(updateProfile({ theme: active }))
    if (updateProfile.fulfilled.match(result)) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    }
  }

  const themes = [
    { key: 'light',  emoji: '☀️', label: 'Light',  desc: 'Clean, bright interface' },
    { key: 'dark',   emoji: '🌙', label: 'Dark',   desc: 'Easy on the eyes at night' },
    { key: 'system', emoji: '💻', label: 'System', desc: 'Follows your OS preference' },
  ]

  return (
    <div className="settings-section">
      <div className="settings-section__header">
        <div className="settings-section__icon">
          <Palette size={18} />
        </div>
        <div>
          <h2 className="settings-section__title">Appearance</h2>
          <p className="settings-section__sub">Choose your preferred colour scheme</p>
        </div>
      </div>

      {saved && (
        <div className="alert alert-success" style={{ marginBottom: 'var(--space-4)' }}>
          <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
          <span>Theme preference saved.</span>
        </div>
      )}

      <div className="theme-cards">
        {themes.map(({ key, emoji, label, desc }) => (
          <button
            key={key}
            type="button"
            id={`theme-${key}`}
            className={`theme-card${active === key ? ' theme-card--active' : ''}`}
            onClick={() => setActive(key)}
          >
            <span className="theme-card__emoji">{emoji}</span>
            <span className="theme-card__label">{label}</span>
            <span className="theme-card__desc">{desc}</span>
          </button>
        ))}
      </div>

      <button
        className="btn btn-primary"
        onClick={handleSave}
        disabled={loading || active === user?.theme}
        style={{ marginTop: 'var(--space-4)' }}
      >
        {loading
          ? <><div className="spinner" /><span>Saving…</span></>
          : <><Palette size={15} /><span>Save Theme</span></>
        }
      </button>
    </div>
  )
}

// ── Change password form ────────────────────────────────────────
function ChangePasswordForm() {
  const dispatch = useDispatch()
  const loading  = useSelector(selectAuthLoading)
  const apiError = useSelector(selectAuthError)

  const [showOld,    setShowOld]    = useState(false)
  const [showNew,    setShowNew]    = useState(false)
  const [showConf,   setShowConf]   = useState(false)
  const [success,    setSuccess]    = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({ mode: 'onBlur' })

  const newPw = watch('new_password', '')

  const onSubmit = async (data) => {
    dispatch(clearError())
    setSuccess(false)

    const result = await dispatch(changePassword({
      old_password:         data.old_password,
      new_password:         data.new_password,
      confirm_new_password: data.confirm_new_password,
    }))

    if (changePassword.fulfilled.match(result)) {
      setSuccess(true)
      reset()
      setTimeout(() => setSuccess(false), 4000)
    }
  }

  const getApiErr = (field) => {
    const errs = apiError?.errors
    if (!errs?.[field]) return null
    return Array.isArray(errs[field]) ? errs[field][0] : errs[field]
  }

  return (
    <div className="settings-section">
      <div className="settings-section__header">
        <div className="settings-section__icon settings-section__icon--danger">
          <Lock size={18} />
        </div>
        <div>
          <h2 className="settings-section__title">Change Password</h2>
          <p className="settings-section__sub">Update your account password</p>
        </div>
      </div>

      {success && (
        <div className="alert alert-success" style={{ marginBottom: 'var(--space-5)' }}>
          <ShieldCheck size={16} style={{ flexShrink: 0 }} />
          <span>Password changed successfully. New tokens issued.</span>
        </div>
      )}

      {apiError && !success && (
        <div className="alert alert-error" style={{ marginBottom: 'var(--space-5)' }}>
          <span>⚠️</span>
          <span>
            {getApiErr('old_password') ??
             getApiErr('new_password') ??
             apiError?.message ??
             'Failed to change password.'}
          </span>
        </div>
      )}

      <form className="settings-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Current password */}
        <div className="form-field">
          <label className="form-label" htmlFor="old-password">Current password</label>
          <div className="form-input-wrapper">
            <input
              id="old-password"
              type={showOld ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Your current password"
              className={`form-input${errors.old_password || getApiErr('old_password') ? ' form-input--error' : ''}`}
              {...register('old_password', { required: 'Current password is required.' })}
            />
            <button
              type="button"
              className="form-input-suffix"
              onClick={() => setShowOld(v => !v)}
              aria-label={showOld ? 'Hide password' : 'Show password'}
            >
              {showOld ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {(errors.old_password || getApiErr('old_password')) && (
            <span className="form-error">
              {errors.old_password?.message ?? getApiErr('old_password')}
            </span>
          )}
        </div>

        {/* New password */}
        <div className="form-field">
          <label className="form-label" htmlFor="new-password">New password</label>
          <div className="form-input-wrapper">
            <input
              id="new-password"
              type={showNew ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Min 8 characters"
              className={`form-input${errors.new_password || getApiErr('new_password') ? ' form-input--error' : ''}`}
              {...register('new_password', {
                required: 'New password is required.',
                minLength: { value: 8, message: 'Must be at least 8 characters.' },
              })}
            />
            <button
              type="button"
              className="form-input-suffix"
              onClick={() => setShowNew(v => !v)}
              aria-label={showNew ? 'Hide password' : 'Show password'}
            >
              {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {(errors.new_password || getApiErr('new_password')) && (
            <span className="form-error">
              {errors.new_password?.message ?? getApiErr('new_password')}
            </span>
          )}
        </div>

        {/* Confirm new password */}
        <div className="form-field">
          <label className="form-label" htmlFor="confirm-new-password">Confirm new password</label>
          <div className="form-input-wrapper">
            <input
              id="confirm-new-password"
              type={showConf ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Repeat new password"
              className={`form-input${errors.confirm_new_password ? ' form-input--error' : ''}`}
              {...register('confirm_new_password', {
                required: 'Please confirm your new password.',
                validate: (val) => val === newPw || 'Passwords do not match.',
              })}
            />
            <button
              type="button"
              className="form-input-suffix"
              onClick={() => setShowConf(v => !v)}
              aria-label={showConf ? 'Hide password' : 'Show password'}
            >
              {showConf ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.confirm_new_password && (
            <span className="form-error">{errors.confirm_new_password.message}</span>
          )}
        </div>

        <div style={{ paddingTop: 'var(--space-2)' }}>
          <button
            id="change-password-submit"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading
              ? <><div className="spinner" /><span>Updating…</span></>
              : <><Lock size={15} /><span>Update Password</span></>
            }
          </button>
        </div>
      </form>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────
export default function SettingsPage() {
  return (
    <div className="settings-page">
      {/* Page header */}
      <div className="page-header" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="page-header__icon">
          <Settings size={22} />
        </div>
        <div>
          <h1 className="page-header__title">Settings</h1>
          <p className="page-header__sub">Manage your account preferences</p>
        </div>
      </div>

      <div className="settings-stack">
        <ThemeSelector />
        <ChangePasswordForm />
      </div>
    </div>
  )
}
