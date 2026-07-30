/**
 * FinSight AI — Savings Goals Page
 * Route: /goals
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import {
  Plus, Edit2, Trash2, X, PiggyBank, Target, CheckCircle,
  AlertCircle, Clock, TrendingUp, RefreshCw,
} from 'lucide-react'

import {
  fetchGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  contributeToGoal,
  clearGoalError,
} from '../store/goalSlice'
import { formatINR } from '../utils/currency'
import ConfirmModal from '../components/ui/ConfirmModal'
import SkeletonLoader from '../components/ui/SkeletonLoader'
import './GoalsPage.css'

// ── Status config ───────────────────────────────────────────────
const STATUS_META = {
  active:    { label: 'Active',    cls: 'gp-badge--active',    icon: Clock       },
  completed: { label: 'Completed', cls: 'gp-badge--completed', icon: CheckCircle },
  overdue:   { label: 'Overdue',   cls: 'gp-badge--overdue',   icon: AlertCircle },
}

// ── Toast ───────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div className={`gp-toast gp-toast--${type}`}>
      <span>{message}</span>
      <button onClick={onClose} aria-label="Close"><X size={14} /></button>
    </div>
  )
}

// ── Goal Form Modal ─────────────────────────────────────────────
const ICON_OPTIONS = [
  { value: 'piggy-bank', label: '🐷 Savings' },
  { value: 'home',       label: '🏠 House'   },
  { value: 'car',        label: '🚗 Car'     },
  { value: 'plane',      label: '✈️ Travel'  },
  { value: 'graduation', label: '🎓 Education' },
  { value: 'heart',      label: '❤️ Health'  },
  { value: 'star',       label: '⭐ Other'   },
]
const COLOR_OPTIONS = ['#10b981','#3b82f6','#8b5cf6','#f59e0b','#ef4444','#06b6d4','#ec4899']

function GoalModal({ open, onClose, editGoal, onSave }) {
  const dispatch = useDispatch()
  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm()
  const selectedColor = watch('color', '#10b981')

  useEffect(() => {
    if (editGoal) {
      setValue('title', editGoal.title)
      setValue('target_amount', editGoal.target_amount)
      setValue('current_amount', editGoal.current_amount)
      setValue('deadline', editGoal.deadline)
      setValue('monthly_contribution', editGoal.monthly_contribution || '')
      setValue('icon', editGoal.icon || 'piggy-bank')
      setValue('color', editGoal.color || '#10b981')
    } else {
      reset({ icon: 'piggy-bank', color: '#10b981' })
    }
  }, [editGoal, open, reset, setValue])

  if (!open) return null

  const onSubmit = async (data) => {
    const payload = {
      title: data.title,
      target_amount: data.target_amount,
      current_amount: data.current_amount || '0',
      deadline: data.deadline,
      monthly_contribution: data.monthly_contribution || null,
      icon: data.icon || 'piggy-bank',
      color: data.color || '#10b981',
    }
    let result
    if (editGoal) {
      result = await dispatch(updateGoal({ id: editGoal.id, data: payload }))
    } else {
      result = await dispatch(createGoal(payload))
    }
    if (!result.error) {
      onSave()
      onClose()
    }
  }

  return (
    <div className="gp-modal-overlay" onClick={onClose}>
      <div className="gp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="gp-modal__header">
          <h2>{editGoal ? 'Edit Goal' : 'Create Savings Goal'}</h2>
          <button onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="gp-modal__form">
          {/* Title */}
          <div className="gp-field">
            <label htmlFor="goal-title">Goal Title *</label>
            <input
              id="goal-title"
              placeholder="e.g. Emergency Fund"
              {...register('title', { required: 'Title is required', maxLength: { value: 150, message: 'Max 150 chars' } })}
            />
            {errors.title && <span className="gp-field__error">{errors.title.message}</span>}
          </div>

          {/* Target / Current */}
          <div className="gp-field-row">
            <div className="gp-field">
              <label htmlFor="goal-target">Target Amount (₹) *</label>
              <input
                id="goal-target"
                type="number"
                step="0.01"
                min="1"
                placeholder="50000"
                {...register('target_amount', {
                  required: 'Target amount is required',
                  min: { value: 0.01, message: 'Must be > 0' },
                })}
              />
              {errors.target_amount && <span className="gp-field__error">{errors.target_amount.message}</span>}
            </div>
            <div className="gp-field">
              <label htmlFor="goal-current">Current Savings (₹)</label>
              <input
                id="goal-current"
                type="number"
                step="0.01"
                min="0"
                placeholder="0"
                {...register('current_amount', { min: { value: 0, message: 'Cannot be negative' } })}
              />
              {errors.current_amount && <span className="gp-field__error">{errors.current_amount.message}</span>}
            </div>
          </div>

          {/* Deadline */}
          <div className="gp-field">
            <label htmlFor="goal-deadline">Target Deadline *</label>
            <input
              id="goal-deadline"
              type="date"
              {...register('deadline', { required: 'Deadline is required' })}
            />
            {errors.deadline && <span className="gp-field__error">{errors.deadline.message}</span>}
          </div>

          {/* Monthly Contribution */}
          <div className="gp-field">
            <label htmlFor="goal-monthly">Monthly Contribution (₹) — optional</label>
            <input
              id="goal-monthly"
              type="number"
              step="0.01"
              min="0"
              placeholder="e.g. 2000"
              {...register('monthly_contribution')}
            />
          </div>

          {/* Icon */}
          <div className="gp-field">
            <label>Icon</label>
            <select id="goal-icon" {...register('icon')}>
              {ICON_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Color */}
          <div className="gp-field">
            <label>Color</label>
            <div className="gp-color-picker">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`gp-color-swatch ${selectedColor === c ? 'gp-color-swatch--selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => setValue('color', c)}
                  aria-label={c}
                />
              ))}
            </div>
          </div>

          <div className="gp-modal__actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : editGoal ? 'Save Changes' : 'Create Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Contribution Modal ──────────────────────────────────────────
function ContributionModal({ open, goal, onClose, onSave }) {
  const dispatch = useDispatch()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  useEffect(() => { if (open) reset() }, [open, reset])
  if (!open || !goal) return null

  const onSubmit = async (data) => {
    const result = await dispatch(contributeToGoal({ id: goal.id, amount: data.amount }))
    if (!result.error) {
      onSave()
      onClose()
    }
  }

  const needed = goal.required_monthly_contribution

  return (
    <div className="gp-modal-overlay" onClick={onClose}>
      <div className="gp-modal gp-modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="gp-modal__header">
          <h2>Add Contribution</h2>
          <button onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="gp-modal__form">
          <p className="gp-contrib__goal-name">{goal.title}</p>
          <p className="gp-contrib__hint">
            Remaining: <strong>{formatINR(goal.remaining_amount)}</strong>
            {needed > 0 && <> · Suggested monthly: <strong>{formatINR(needed)}</strong></>}
          </p>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="gp-field">
              <label htmlFor="contrib-amount">Contribution Amount (₹) *</label>
              <input
                id="contrib-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="e.g. 2000"
                autoFocus
                {...register('amount', {
                  required: 'Amount is required',
                  min: { value: 0.01, message: 'Must be positive' },
                })}
              />
              {errors.amount && <span className="gp-field__error">{errors.amount.message}</span>}
            </div>
            <div className="gp-modal__actions" style={{ marginTop: 'var(--space-4)' }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Adding…' : 'Add Contribution'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

// ── Goal Card ───────────────────────────────────────────────────
const ICON_EMOJI = {
  'piggy-bank': '🐷', home: '🏠', car: '🚗', plane: '✈️',
  graduation: '🎓', heart: '❤️', star: '⭐',
}

function GoalCard({ goal, onEdit, onDelete, onContribute }) {
  const meta = STATUS_META[goal.status] || STATUS_META.active
  const Icon = meta.icon
  const pct = Math.min(goal.completion_percentage, 100)
  const emoji = ICON_EMOJI[goal.icon] || '⭐'

  return (
    <div className={`gp-card gp-card--${goal.status}`} style={{ '--goal-color': goal.color || '#10b981' }}>
      {/* Card header */}
      <div className="gp-card__head">
        <div className="gp-card__icon" style={{ background: `${goal.color}22` }}>
          <span>{emoji}</span>
        </div>
        <div className="gp-card__title-wrap">
          <h3 className="gp-card__title">{goal.title}</h3>
          <span className={`gp-badge ${meta.cls}`}>
            <Icon size={11} /> {meta.label}
          </span>
        </div>
        <div className="gp-card__actions">
          <button className="btn btn-ghost btn-sm" onClick={onEdit} aria-label="Edit goal" title="Edit">
            <Edit2 size={14} />
          </button>
          <button className="btn btn-ghost btn-sm gp-card__del" onClick={onDelete} aria-label="Delete goal" title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="gp-card__progress-wrap">
        <div className="gp-card__progress-bar">
          <div
            className="gp-card__progress-fill"
            style={{ width: `${pct}%`, background: goal.color || '#10b981' }}
          />
        </div>
        <span className="gp-card__pct">{pct}%</span>
      </div>

      {/* Amounts */}
      <div className="gp-card__amounts">
        <div>
          <p className="gp-card__lbl">Saved</p>
          <p className="gp-card__val" style={{ color: goal.color }}>{formatINR(goal.current_amount)}</p>
        </div>
        <div>
          <p className="gp-card__lbl">Target</p>
          <p className="gp-card__val">{formatINR(goal.target_amount)}</p>
        </div>
        <div>
          <p className="gp-card__lbl">Remaining</p>
          <p className="gp-card__val">{formatINR(goal.remaining_amount)}</p>
        </div>
      </div>

      {/* Meta row */}
      <div className="gp-card__meta">
        <div className="gp-card__meta-item">
          <Clock size={12} />
          <span>
            {goal.status === 'completed'
              ? 'Goal reached!'
              : `${goal.days_remaining} days left`}
          </span>
        </div>
        {goal.estimated_completion_date && goal.status === 'active' && (
          <div className="gp-card__meta-item">
            <TrendingUp size={12} />
            <span>Est. completion: {goal.estimated_completion_date}</span>
          </div>
        )}
        {goal.required_monthly_contribution > 0 && goal.status === 'active' && (
          <div className="gp-card__meta-item">
            <Target size={12} />
            <span>Need {formatINR(goal.required_monthly_contribution)}/mo</span>
          </div>
        )}
      </div>

      {/* Action button */}
      {goal.status !== 'completed' && (
        <button className="gp-card__contribute-btn" onClick={onContribute}>
          <Plus size={14} /> Add Contribution
        </button>
      )}
    </div>
  )
}

// ── Main Page ───────────────────────────────────────────────────
export default function GoalsPage() {
  const dispatch = useDispatch()
  const { items: goals, loading, error } = useSelector((s) => s.goals)

  const [showModal, setShowModal] = useState(false)
  const [editGoal, setEditGoal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [contributeTarget, setContributeTarget] = useState(null)
  const [toast, setToast] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => { dispatch(fetchGoals()) }, [dispatch])

  useEffect(() => {
    if (error) {
      const msg = error?.errors ? JSON.stringify(error.errors) : error?.message || 'An error occurred.'
      setToast({ message: msg, type: 'error' })
      dispatch(clearGoalError())
    }
  }, [error, dispatch])

  const openCreate = () => { setEditGoal(null); setShowModal(true) }
  const openEdit = (g) => { setEditGoal(g); setShowModal(true) }

  const handleSave = () => {
    setToast({ message: editGoal ? 'Goal updated!' : 'Goal created!', type: 'success' })
    dispatch(fetchGoals())
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const res = await dispatch(deleteGoal(deleteTarget.id))
    setDeleteTarget(null)
    if (!res.error) setToast({ message: 'Goal deleted.', type: 'success' })
  }

  const handleContributed = () => {
    setToast({ message: 'Contribution added!', type: 'success' })
    dispatch(fetchGoals())
  }

  const filtered = filter === 'all' ? goals : goals.filter((g) => g.status === filter)

  const activeCount    = goals.filter((g) => g.status === 'active').length
  const completedCount = goals.filter((g) => g.status === 'completed').length
  const overdueCount   = goals.filter((g) => g.status === 'overdue').length

  return (
    <div className="gp-page">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="gp-header">
        <div>
          <h1 className="gp-header__title">Savings Goals</h1>
          <p className="gp-header__sub">Track progress toward your financial milestones.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="add-goal-btn">
          <Plus size={18} /> New Goal
        </button>
      </div>

      {/* Summary row */}
      {goals.length > 0 && (
        <div className="gp-summary-row">
          <span className="gp-summary-chip gp-summary-chip--active">{activeCount} Active</span>
          <span className="gp-summary-chip gp-summary-chip--completed">{completedCount} Completed</span>
          {overdueCount > 0 && (
            <span className="gp-summary-chip gp-summary-chip--overdue">{overdueCount} Overdue</span>
          )}
        </div>
      )}

      {/* Filter tabs */}
      <div className="gp-filter-tabs">
        {['all', 'active', 'completed', 'overdue'].map((f) => (
          <button
            key={f}
            className={`gp-tab ${filter === f ? 'gp-tab--active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Goals grid */}
      {loading ? (
        <SkeletonLoader count={3} height={220} />
      ) : filtered.length === 0 ? (
        <div className="gp-empty">
          <PiggyBank size={48} className="gp-empty__icon" />
          <h3>{goals.length === 0 ? 'No savings goals yet' : `No ${filter} goals`}</h3>
          <p>
            {goals.length === 0
              ? 'Create your first goal to start saving toward something meaningful.'
              : `You have no ${filter} goals at the moment.`}
          </p>
          {goals.length === 0 && (
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Create First Goal
            </button>
          )}
        </div>
      ) : (
        <div className="gp-grid">
          {filtered.map((g) => (
            <GoalCard
              key={g.id}
              goal={g}
              onEdit={() => openEdit(g)}
              onDelete={() => setDeleteTarget(g)}
              onContribute={() => setContributeTarget(g)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <GoalModal
        open={showModal}
        onClose={() => setShowModal(false)}
        editGoal={editGoal}
        onSave={handleSave}
      />
      <ContributionModal
        open={!!contributeTarget}
        goal={contributeTarget}
        onClose={() => setContributeTarget(null)}
        onSave={handleContributed}
      />
      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Goal"
        message={`Delete "${deleteTarget?.title}"? All progress will be lost.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
