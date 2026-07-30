/**
 * FinSight AI — Budget Management Page
 * Route: /budgets
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import {
  Plus, Edit2, Trash2, X, RefreshCw, AlertTriangle,
  CheckCircle, TrendingUp, Wallet, Target, ChevronLeft, ChevronRight,
} from 'lucide-react'

import {
  fetchBudgets,
  fetchBudgetSummary,
  createBudget,
  updateBudget,
  deleteBudget,
  clearBudgetError,
} from '../store/budgetSlice'
import { fetchCategories } from '../store/categorySlice'
import { formatINR, currentMonthStr, formatMonthLabel } from '../utils/currency'
import ConfirmModal from '../components/ui/ConfirmModal'
import SkeletonLoader from '../components/ui/SkeletonLoader'
import './BudgetsPage.css'

// ── Status badge helper ─────────────────────────────────────────
const STATUS_META = {
  safe:     { label: 'Safe',     cls: 'badge--safe'     },
  warning:  { label: 'Warning',  cls: 'badge--warning'  },
  exceeded: { label: 'Exceeded', cls: 'badge--exceeded' },
}

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div className={`bp-toast bp-toast--${type}`}>
      <span>{message}</span>
      <button onClick={onClose} aria-label="Close"><X size={14} /></button>
    </div>
  )
}

function BudgetProgress({ pct, status }) {
  const clr = status === 'exceeded' ? '#ef4444' : status === 'warning' ? '#f59e0b' : '#10b981'
  const width = Math.min(pct, 100)
  return (
    <div className="bp-progress-bar">
      <div
        className="bp-progress-bar__fill"
        style={{ width: `${width}%`, background: clr }}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </div>
  )
}

function BudgetModal({ open, onClose, categories, editBudget, selectedMonth, onSave }) {
  const dispatch = useDispatch()
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm()

  useEffect(() => {
    if (editBudget) {
      setValue('category', editBudget.category)
      setValue('amount_limit', editBudget.amount_limit)
      setValue('month', editBudget.month ? editBudget.month.slice(0, 7) : selectedMonth)
    } else {
      reset({ month: selectedMonth })
    }
  }, [editBudget, open, selectedMonth, reset, setValue])

  if (!open) return null

  const onSubmit = async (data) => {
    const payload = {
      category: Number(data.category),
      amount_limit: data.amount_limit,
      month: `${data.month}-01`,
    }
    let result
    if (editBudget) {
      result = await dispatch(updateBudget({ id: editBudget.id, data: payload }))
    } else {
      result = await dispatch(createBudget(payload))
    }
    if (!result.error) {
      onSave()
      onClose()
    }
  }

  const expenseCategories = categories.filter((c) => c.type === 'expense')

  return (
    <div className="bp-modal-overlay" onClick={onClose}>
      <div className="bp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="bp-modal__header">
          <h2>{editBudget ? 'Edit Budget' : 'Add Budget'}</h2>
          <button onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="bp-modal__form">
          {/* Category */}
          <div className="bp-field">
            <label htmlFor="budget-category">Expense Category *</label>
            <select
              id="budget-category"
              {...register('category', { required: 'Category is required' })}
            >
              <option value="">Select category…</option>
              {expenseCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.category && <span className="bp-field__error">{errors.category.message}</span>}
          </div>

          {/* Amount */}
          <div className="bp-field">
            <label htmlFor="budget-amount">Monthly Budget Limit (₹) *</label>
            <input
              id="budget-amount"
              type="number"
              step="0.01"
              min="1"
              placeholder="e.g. 5000"
              {...register('amount_limit', {
                required: 'Amount is required',
                min: { value: 1, message: 'Must be greater than 0' },
              })}
            />
            {errors.amount_limit && <span className="bp-field__error">{errors.amount_limit.message}</span>}
          </div>

          {/* Month */}
          <div className="bp-field">
            <label htmlFor="budget-month">Month *</label>
            <input
              id="budget-month"
              type="month"
              {...register('month', { required: 'Month is required' })}
            />
            {errors.month && <span className="bp-field__error">{errors.month.message}</span>}
          </div>

          <div className="bp-modal__actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : editBudget ? 'Save Changes' : 'Add Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Main Page ───────────────────────────────────────────────────

export default function BudgetsPage() {
  const dispatch = useDispatch()
  const { items: budgets, summary, loading, error } = useSelector((s) => s.budgets)
  const { items: categories } = useSelector((s) => s.categories)

  const [month, setMonth] = useState(currentMonthStr())
  const [showModal, setShowModal] = useState(false)
  const [editBudget, setEditBudget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState(null)

  const load = () => {
    dispatch(fetchBudgets(month))
    dispatch(fetchBudgetSummary(month))
  }

  useEffect(() => {
    load()
    dispatch(fetchCategories({ type: 'expense' }))
  }, [month])

  useEffect(() => {
    if (error) {
      const msg = error?.message || error?.errors
        ? JSON.stringify(error?.errors || error?.message)
        : 'An error occurred.'
      setToast({ message: msg, type: 'error' })
      dispatch(clearBudgetError())
    }
  }, [error])

  const handleMonthStep = (dir) => {
    const [y, m] = month.split('-').map(Number)
    const d = new Date(y, m - 1 + dir, 1)
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }

  const handleSave = () => {
    setToast({ message: editBudget ? 'Budget updated!' : 'Budget created!', type: 'success' })
    load()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const res = await dispatch(deleteBudget(deleteTarget.id))
    setDeleteTarget(null)
    if (!res.error) {
      setToast({ message: 'Budget deleted.', type: 'success' })
      load()
    }
  }

  const openEdit = (b) => {
    setEditBudget(b)
    setShowModal(true)
  }

  const openCreate = () => {
    setEditBudget(null)
    setShowModal(true)
  }

  return (
    <div className="bp-page">
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      {/* Header */}
      <div className="bp-header">
        <div>
          <h1 className="bp-header__title">Budget Manager</h1>
          <p className="bp-header__sub">Set monthly spending limits by category and track your progress.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="add-budget-btn">
          <Plus size={18} /> Add Budget
        </button>
      </div>

      {/* Month Picker */}
      <div className="bp-month-picker">
        <button className="btn btn-ghost btn-sm" onClick={() => handleMonthStep(-1)} aria-label="Previous month">
          <ChevronLeft size={18} />
        </button>
        <span className="bp-month-picker__label">{formatMonthLabel(month)}</span>
        <button className="btn btn-ghost btn-sm" onClick={() => handleMonthStep(1)} aria-label="Next month">
          <ChevronRight size={18} />
        </button>
        <input
          type="month"
          className="bp-month-picker__input"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          aria-label="Select month"
        />
      </div>

      {/* Summary Stat Cards */}
      <div className="bp-stats-grid">
        <div className="bp-stat-card bp-stat-card--blue">
          <div className="bp-stat-card__icon"><Wallet size={22} /></div>
          <div>
            <p className="bp-stat-card__label">Total Budget</p>
            <p className="bp-stat-card__value">{formatINR(summary?.total_budget_limit || 0)}</p>
          </div>
        </div>
        <div className="bp-stat-card bp-stat-card--red">
          <div className="bp-stat-card__icon"><TrendingUp size={22} /></div>
          <div>
            <p className="bp-stat-card__label">Total Spent</p>
            <p className="bp-stat-card__value">{formatINR(summary?.total_spent || 0)}</p>
          </div>
        </div>
        <div className="bp-stat-card bp-stat-card--green">
          <div className="bp-stat-card__icon"><Target size={22} /></div>
          <div>
            <p className="bp-stat-card__label">Remaining</p>
            <p className="bp-stat-card__value">{formatINR(summary?.total_remaining || 0)}</p>
          </div>
        </div>
        <div className="bp-stat-card bp-stat-card--amber">
          <div className="bp-stat-card__icon"><AlertTriangle size={22} /></div>
          <div>
            <p className="bp-stat-card__label">Warnings</p>
            <p className="bp-stat-card__value">
              {(summary?.warning_count || 0) + (summary?.exceeded_count || 0)}
            </p>
            <p className="bp-stat-card__sub">
              {summary?.exceeded_count || 0} exceeded
            </p>
          </div>
        </div>
      </div>

      {/* Budget List */}
      {loading ? (
        <SkeletonLoader count={3} height={80} />
      ) : budgets.length === 0 ? (
        <div className="bp-empty">
          <Wallet size={48} className="bp-empty__icon" />
          <h3>No budgets for {formatMonthLabel(month)}</h3>
          <p>Set category spending limits to track your expenses.</p>
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Create First Budget
          </button>
        </div>
      ) : (
        <div className="bp-list">
          <div className="bp-list__header">
            <span>Category</span>
            <span>Spent / Limit</span>
            <span>Progress</span>
            <span>Status</span>
            <span>Actions</span>
          </div>
          {budgets.map((b) => {
            const meta = STATUS_META[b.status] || STATUS_META.safe
            return (
              <div key={b.id} className={`bp-row ${b.is_warning ? 'bp-row--warning' : ''}`}>
                {/* Category */}
                <div className="bp-row__cat">
                  <div
                    className="bp-row__cat-icon"
                    style={{ background: `${b.category_color}22`, color: b.category_color }}
                  >
                    {b.category_icon ? b.category_icon.slice(0, 2).toUpperCase() : '📁'}
                  </div>
                  <span className="bp-row__cat-name">{b.category_name}</span>
                </div>

                {/* Amounts */}
                <div className="bp-row__amounts">
                  <span className="bp-row__spent">{formatINR(b.spent_amount)}</span>
                  <span className="bp-row__sep">/</span>
                  <span className="bp-row__limit">{formatINR(b.amount_limit)}</span>
                  <span className="bp-row__remaining">({formatINR(b.remaining_amount)} left)</span>
                </div>

                {/* Progress */}
                <div className="bp-row__progress">
                  <BudgetProgress pct={b.usage_percentage} status={b.status} />
                  <span className="bp-row__pct">{b.usage_percentage}%</span>
                </div>

                {/* Status badge */}
                <div>
                  <span className={`bp-badge ${meta.cls}`}>{meta.label}</span>
                </div>

                {/* Actions */}
                <div className="bp-row__actions">
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => openEdit(b)}
                    aria-label="Edit budget"
                    title="Edit"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    className="btn btn-ghost btn-sm bp-row__del"
                    onClick={() => setDeleteTarget(b)}
                    aria-label="Delete budget"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modals */}
      <BudgetModal
        open={showModal}
        onClose={() => setShowModal(false)}
        categories={categories}
        editBudget={editBudget}
        selectedMonth={month}
        onSave={handleSave}
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Budget"
        message={`Delete the budget for "${deleteTarget?.category_name}"? This cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
