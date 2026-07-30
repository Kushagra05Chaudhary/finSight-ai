/**
 * FinSight AI — Profile Page
 * View and update: full name, avatar URL, currency, timezone, theme.
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import {
  User,
  Camera,
  Globe,
  Clock,
  Palette,
  Save,
  CheckCircle2,
} from 'lucide-react'

import {
  fetchProfile,
  updateProfile,
  selectUser,
  selectAuthLoading,
  selectAuthError,
  clearError,
} from '../store/authSlice'
import './ProfilePage.css'

// Common IANA timezones (subset)
const TIMEZONES = [
  'Asia/Kolkata', 'UTC', 'America/New_York', 'America/Chicago',
  'America/Denver', 'America/Los_Angeles', 'Europe/London',
  'Europe/Paris', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Shanghai',
  'Asia/Singapore', 'Asia/Dubai', 'Australia/Sydney', 'Pacific/Auckland',
]

// Common currency codes
const CURRENCIES = [
  'INR', 'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF',
  'CNY', 'SGD', 'AED', 'NZD', 'MXN', 'BRL', 'ZAR',
]

export default function ProfilePage() {
  const dispatch = useDispatch()
  const user     = useSelector(selectUser)
  const loading  = useSelector(selectAuthLoading)
  const apiError = useSelector(selectAuthError)

  const [saved, setSaved] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({ mode: 'onBlur' })

  // Populate form when user data arrives
  useEffect(() => {
    if (!user) {
      dispatch(fetchProfile())
    }
  }, [dispatch, user])

  useEffect(() => {
    if (user) {
      reset({
        full_name: user.full_name ?? '',
        avatar:    user.avatar_url ?? '',
        currency:  user.currency ?? 'INR',
        timezone:  user.timezone ?? 'Asia/Kolkata',
        theme:     user.theme ?? 'system',
      })
    }
  }, [user, reset])

  const onSubmit = async (data) => {
    dispatch(clearError())
    setSaved(false)

    // Build form data (avatar is a URL string, not file, for now)
    const payload = {
      full_name: data.full_name,
      currency:  data.currency,
      timezone:  data.timezone,
      theme:     data.theme,
    }

    const result = await dispatch(updateProfile(payload))
    if (updateProfile.fulfilled.match(result)) {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  const avatarInitial = user?.full_name?.charAt(0).toUpperCase() ?? '?'

  const getApiFieldError = (field) => {
    const errs = apiError?.errors
    if (!errs?.[field]) return null
    return Array.isArray(errs[field]) ? errs[field][0] : errs[field]
  }

  return (
    <div className="profile-page">
      {/* Page header */}
      <div className="page-header">
        <div className="page-header__icon">
          <User size={22} />
        </div>
        <div>
          <h1 className="page-header__title">Profile</h1>
          <p className="page-header__sub">Manage your personal information</p>
        </div>
      </div>

      <div className="profile-page__layout">
        {/* Avatar card */}
        <aside className="profile-avatar-card">
          <div className="profile-avatar">
            {user?.avatar_url
              ? <img src={user.avatar_url} alt={user?.full_name} />
              : <span>{avatarInitial}</span>
            }
            <div className="profile-avatar__overlay" aria-hidden="true">
              <Camera size={20} />
            </div>
          </div>
          <p className="profile-avatar__name">{user?.full_name}</p>
          <p className="profile-avatar__email">{user?.email}</p>

          <div className="profile-meta-list">
            <div className="profile-meta-item">
              <Globe size={14} />
              <span>{user?.currency ?? 'INR'}</span>
            </div>
            <div className="profile-meta-item">
              <Clock size={14} />
              <span>{user?.timezone ?? 'Asia/Kolkata'}</span>
            </div>
            <div className="profile-meta-item">
              <Palette size={14} />
              <span style={{ textTransform: 'capitalize' }}>{user?.theme ?? 'system'} theme</span>
            </div>
          </div>

          <div className="profile-joined">
            Member since{' '}
            {user?.created_at
              ? new Date(user.created_at).toLocaleDateString('en-IN', {
                  month: 'long',
                  year: 'numeric',
                })
              : '—'}
          </div>
        </aside>

        {/* Edit form */}
        <div className="profile-form-card">
          <h2 className="profile-form-card__title">Edit Profile</h2>

          {/* Success banner */}
          {saved && (
            <div className="alert alert-success" style={{ marginBottom: 'var(--space-5)' }}>
              <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
              <span>Profile updated successfully.</span>
            </div>
          )}

          {/* API error */}
          {apiError && !saved && (
            <div className="alert alert-error" style={{ marginBottom: 'var(--space-5)' }}>
              <span>⚠️</span>
              <span>{apiError?.message ?? 'Update failed. Please try again.'}</span>
            </div>
          )}

          <form className="profile-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Full name */}
            <div className="form-field">
              <label className="form-label" htmlFor="profile-name">Full name</label>
              <input
                id="profile-name"
                type="text"
                autoComplete="name"
                className={`form-input${errors.full_name || getApiFieldError('full_name') ? ' form-input--error' : ''}`}
                {...register('full_name', {
                  required: 'Full name is required.',
                  minLength: { value: 2, message: 'Must be at least 2 characters.' },
                  pattern: {
                    value: /^[A-Za-z\s\-'.]+$/,
                    message: "Only letters, spaces, hyphens, apostrophes and periods.",
                  },
                })}
              />
              {(errors.full_name || getApiFieldError('full_name')) && (
                <span className="form-error">
                  {errors.full_name?.message ?? getApiFieldError('full_name')}
                </span>
              )}
            </div>

            {/* Currency */}
            <div className="form-field">
              <label className="form-label" htmlFor="profile-currency">
                <Globe size={14} style={{ display: 'inline', marginRight: 4 }} />
                Preferred Currency
              </label>
              <select
                id="profile-currency"
                className="form-input form-select"
                {...register('currency')}
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Timezone */}
            <div className="form-field">
              <label className="form-label" htmlFor="profile-timezone">
                <Clock size={14} style={{ display: 'inline', marginRight: 4 }} />
                Timezone
              </label>
              <select
                id="profile-timezone"
                className="form-input form-select"
                {...register('timezone')}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
            </div>

            {/* Theme */}
            <div className="form-field">
              <label className="form-label">
                <Palette size={14} style={{ display: 'inline', marginRight: 4 }} />
                Theme
              </label>
              <div className="theme-radio-group">
                {['light', 'dark', 'system'].map((t) => (
                  <label key={t} className="theme-radio">
                    <input
                      type="radio"
                      value={t}
                      {...register('theme')}
                    />
                    <span className={`theme-radio__pill theme-radio__pill--${t}`}>
                      {t === 'light' ? '☀️' : t === 'dark' ? '🌙' : '💻'}
                      {' '}{t.charAt(0).toUpperCase() + t.slice(1)}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="profile-form__actions">
              <button
                id="profile-save"
                type="submit"
                className="btn btn-primary"
                disabled={loading || !isDirty}
              >
                {loading
                  ? <><div className="spinner" /><span>Saving…</span></>
                  : <><Save size={16} /><span>Save Changes</span></>
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
