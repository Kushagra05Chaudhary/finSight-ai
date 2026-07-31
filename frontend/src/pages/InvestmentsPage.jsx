/**
 * FinSight AI — Investment Portfolio Page (Phase 7)
 * Route: /investments
 */

import { useEffect, useState, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import {
  TrendingUp,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  PieChart as PieIcon,
  BarChart2,
  ArrowUpRight,
  ArrowDownRight,
  Coins,
  Landmark,
  ShieldCheck,
  Briefcase,
  Layers,
  AlertCircle,
  Clock,
} from 'lucide-react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

import {
  fetchInvestments,
  createInvestment,
  updateInvestment,
  deleteInvestment,
  fetchInvestmentSummary,
  fetchAssetAllocation,
  fetchPortfolioPerformance,
  clearInvestmentError,
} from '../store/investmentSlice'
import StatCard from '../components/ui/StatCard'
import ChartCard from '../components/ui/ChartCard'
import EmptyChartState from '../components/ui/EmptyChartState'
import Pagination from '../components/ui/Pagination'
import ConfirmModal from '../components/ui/ConfirmModal'
import SkeletonLoader from '../components/ui/SkeletonLoader'
import { formatINR } from '../utils/currency'
import './InvestmentsPage.css'

const ASSET_TYPES = [
  { value: 'stock', label: 'Stock', color: '#3b82f6', icon: TrendingUp },
  { value: 'mutual_fund', label: 'Mutual Fund', color: '#10b981', icon: Layers },
  { value: 'fixed_deposit', label: 'Fixed Deposit', color: '#f59e0b', icon: Landmark },
  { value: 'gold', label: 'Gold', color: '#eab308', icon: Coins },
  { value: 'crypto', label: 'Crypto', color: '#a855f7', icon: Briefcase },
  { value: 'ppf', label: 'PPF', color: '#0ea5e9', icon: ShieldCheck },
  { value: 'nps', label: 'NPS', color: '#ec4899', icon: ShieldCheck },
  { value: 'other', label: 'Other', color: '#6b7280', icon: PieIcon },
]

const ASSET_TYPE_MAP = ASSET_TYPES.reduce((acc, curr) => {
  acc[curr.value] = curr
  return acc
}, {})

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 1100,
        background: type === 'error' ? '#ef4444' : '#10b981',
        color: '#fff',
        padding: '10px 18px',
        borderRadius: 8,
        fontWeight: 600,
        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      {type === 'error' ? <AlertCircle size={18} /> : <TrendingUp size={18} />}
      <span>{message}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
        <X size={16} />
      </button>
    </div>
  )
}

export default function InvestmentsPage() {
  const dispatch = useDispatch()
  const {
    items,
    count,
    page,
    totalPages,
    summary,
    allocation,
    performance,
    loading,
    actionLoading,
    error,
  } = useSelector((state) => state.investments)

  // Local state
  const [search, setSearch] = useState('')
  const [assetTypeFilter, setAssetTypeFilter] = useState('')
  const [ordering, setOrdering] = useState('-purchase_date')
  const [currentPage, setCurrentPage] = useState(1)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingInv, setEditingInv] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [toast, setToast] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      asset_type: 'stock',
      symbol: '',
      quantity: '',
      purchase_price: '',
      invested_amount: '',
      current_value: '',
      purchase_date: new Date().toISOString().split('T')[0],
      notes: '',
    },
  })

  const watchAssetType = watch('asset_type')
  const watchQty = watch('quantity')
  const watchPrice = watch('purchase_price')

  // Auto calculate invested_amount when quantity & purchase_price are provided
  useEffect(() => {
    if (watchQty && watchPrice && !isNaN(watchQty) && !isNaN(watchPrice)) {
      const calc = (parseFloat(watchQty) * parseFloat(watchPrice)).toFixed(2)
      setValue('invested_amount', calc)
    }
  }, [watchQty, watchPrice, setValue])

  useEffect(() => {
    dispatch(fetchInvestmentSummary())
    dispatch(fetchAssetAllocation())
    dispatch(fetchPortfolioPerformance())
  }, [dispatch])

  useEffect(() => {
    dispatch(
      fetchInvestments({
        page: currentPage,
        search,
        asset_type: assetTypeFilter,
        ordering,
      })
    )
  }, [dispatch, currentPage, search, assetTypeFilter, ordering])

  useEffect(() => {
    if (error) {
      setToast({ message: typeof error === 'string' ? error : 'An error occurred', type: 'error' })
      dispatch(clearInvestmentError())
    }
  }, [error, dispatch])

  const openAddModal = () => {
    setEditingInv(null)
    reset({
      name: '',
      asset_type: 'stock',
      symbol: '',
      quantity: '',
      purchase_price: '',
      invested_amount: '',
      current_value: '',
      purchase_date: new Date().toISOString().split('T')[0],
      notes: '',
    })
    setModalOpen(true)
  }

  const openEditModal = (inv) => {
    setEditingInv(inv)
    reset({
      name: inv.name,
      asset_type: inv.asset_type,
      symbol: inv.symbol || '',
      quantity: inv.quantity ? String(inv.quantity) : '',
      purchase_price: inv.purchase_price ? String(inv.purchase_price) : '',
      invested_amount: String(inv.invested_amount),
      current_value: String(inv.current_value),
      purchase_date: inv.purchase_date,
      notes: inv.notes || '',
    })
    setModalOpen(true)
  }

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      quantity: data.quantity ? parseFloat(data.quantity) : null,
      purchase_price: data.purchase_price ? parseFloat(data.purchase_price) : null,
      invested_amount: parseFloat(data.invested_amount),
      current_value: parseFloat(data.current_value),
    }

    if (editingInv) {
      const res = await dispatch(updateInvestment({ id: editingInv.id, data: payload }))
      if (!res.error) {
        setToast({ message: 'Investment updated successfully', type: 'success' })
        setModalOpen(false)
      }
    } else {
      const res = await dispatch(createInvestment(payload))
      if (!res.error) {
        setToast({ message: 'Investment added successfully', type: 'success' })
        setModalOpen(false)
      }
    }
  }

  const handleDelete = async () => {
    if (!deletingId) return
    const res = await dispatch(deleteInvestment(deletingId))
    if (!res.error) {
      setToast({ message: 'Investment deleted', type: 'success' })
    }
    setDeletingId(null)
  }

  // Prepared chart data
  const pieData = useMemo(() => {
    return (allocation || []).map((item) => ({
      name: item.asset_type_label,
      value: item.current_value,
      color: ASSET_TYPE_MAP[item.asset_type]?.color || '#6b7280',
    }))
  }, [allocation])

  const perfData = useMemo(() => {
    return (performance || []).map((item) => ({
      date: item.snapshot_date,
      value: item.total_portfolio_value,
    }))
  }, [performance])

  const showQtyPriceFields = ['stock', 'mutual_fund', 'crypto', 'gold'].includes(watchAssetType)

  return (
    <div className="inv-page">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="inv-header">
        <div>
          <h1 className="inv-header__title">Investment Portfolio</h1>
          <p className="inv-header__sub">Track your assets, returns, performance, and portfolio allocation.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} />
          <span>Add Investment</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="inv-grid-stats">
        <StatCard
          title="Total Invested"
          value={formatINR(summary?.total_invested_amount || 0)}
          icon={Landmark}
          variant="primary"
        />
        <StatCard
          title="Current Value"
          value={formatINR(summary?.total_current_value || 0)}
          icon={Coins}
          variant="success"
        />
        <StatCard
          title="Total Profit / Loss"
          value={`${(summary?.total_profit_loss || 0) >= 0 ? '+' : ''}${formatINR(summary?.total_profit_loss || 0)}`}
          icon={(summary?.total_profit_loss || 0) >= 0 ? ArrowUpRight : ArrowDownRight}
          variant={(summary?.total_profit_loss || 0) >= 0 ? 'success' : 'danger'}
        />
        <StatCard
          title="Total Return"
          value={`${(summary?.total_return_percentage || 0) >= 0 ? '+' : ''}${(summary?.total_return_percentage || 0).toFixed(2)}%`}
          icon={TrendingUp}
          variant={(summary?.total_return_percentage || 0) >= 0 ? 'success' : 'danger'}
        />
      </div>

      {/* Analytics Section */}
      <div className="inv-charts-grid">
        <ChartCard title="Asset Allocation" subtitle="Portfolio distribution by category">
          {pieData.length === 0 ? (
            <EmptyChartState icon={PieIcon} message="No investment allocation data available" />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {pieData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatINR(val)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Portfolio Growth" subtitle="Historical portfolio value snapshot">
          {perfData.length === 0 ? (
            <EmptyChartState icon={BarChart2} message="No historical portfolio snapshot recorded yet" />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={perfData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="invGrowthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={11} tickFormatter={(v) => formatINR(v, true)} />
                <Tooltip formatter={(val) => [formatINR(val), 'Portfolio Value']} />
                <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} fill="url(#invGrowthGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Controls Bar */}
      <div className="inv-controls">
        <div className="inv-controls__search">
          <Search size={16} className="inv-controls__search-icon" />
          <input
            type="text"
            className="input-field"
            placeholder="Search by investment name or symbol..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentPage(1)
            }}
          />
        </div>

        <div className="inv-controls__filters">
          <select
            className="input-field"
            value={assetTypeFilter}
            onChange={(e) => {
              setAssetTypeFilter(e.target.value)
              setCurrentPage(1)
            }}
            style={{ width: 160 }}
          >
            <option value="">All Asset Types</option>
            {ASSET_TYPES.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>

          <select
            className="input-field"
            value={ordering}
            onChange={(e) => setOrdering(e.target.value)}
            style={{ width: 170 }}
          >
            <option value="-purchase_date">Newest First</option>
            <option value="purchase_date">Oldest First</option>
            <option value="-current_value">Highest Value</option>
            <option value="-profit_loss">Highest Profit</option>
            <option value="-return_percentage">Highest Return %</option>
            <option value="-invested_amount">Highest Invested</option>
          </select>
        </div>
      </div>

      {/* Investments Table */}
      <div className="inv-table-card">
        {loading ? (
          <div style={{ padding: '2rem' }}>
            <SkeletonLoader count={5} height={40} />
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <PieIcon size={44} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
            <p style={{ fontSize: '1rem', fontWeight: 600 }}>No investments found.</p>
            <p style={{ fontSize: '0.85rem' }}>Add your first investment or adjust search filters.</p>
          </div>
        ) : (
          <div className="inv-table-wrapper">
            <table className="inv-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Type</th>
                  <th>Invested</th>
                  <th>Current Value</th>
                  <th>Profit / Loss</th>
                  <th>Return</th>
                  <th>Purchase Date</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((inv) => {
                  const meta = ASSET_TYPE_MAP[inv.asset_type] || ASSET_TYPE_MAP.other
                  const Icon = meta.icon
                  const pl = inv.profit_loss || 0
                  const isPositive = pl >= 0

                  return (
                    <tr key={inv.id}>
                      <td>
                        <div className="inv-asset-cell">
                          <div className="inv-asset-icon" style={{ background: `${meta.color}20`, color: meta.color }}>
                            <Icon size={18} />
                          </div>
                          <div>
                            <div className="inv-asset-title">{inv.name}</div>
                            {inv.symbol && <div className="inv-asset-symbol">{inv.symbol}</div>}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`inv-badge inv-badge--${inv.asset_type}`}>{meta.label}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{formatINR(inv.invested_amount)}</td>
                      <td style={{ fontWeight: 600 }}>{formatINR(inv.current_value)}</td>
                      <td className={isPositive ? 'inv-amount-pos' : 'inv-amount-neg'}>
                        {isPositive ? '+' : ''}
                        {formatINR(pl)}
                      </td>
                      <td className={isPositive ? 'inv-amount-pos' : 'inv-amount-neg'}>
                        {isPositive ? '+' : ''}
                        {(inv.return_percentage || 0).toFixed(2)}%
                      </td>
                      <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{inv.purchase_date}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="inv-actions" style={{ justifyContent: 'flex-end' }}>
                          <button onClick={() => openEditModal(inv)} title="Edit Investment">
                            <Edit2 size={16} />
                          </button>
                          <button
                            className="inv-btn-delete"
                            onClick={() => setDeletingId(inv.id)}
                            title="Delete Investment"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div style={{ padding: '1rem' }}>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(p) => setCurrentPage(p)}
            />
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="inv-modal-overlay">
          <div className="inv-modal">
            <div className="inv-modal__header">
              <h2 className="inv-modal__title">{editingInv ? 'Edit Investment' : 'Add New Investment'}</h2>
              <button
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="inv-form-grid">
              <div className="inv-form-full">
                <label className="form-label">Asset Name *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Reliance Industries, Nifty 50 Index Fund"
                  {...register('name', { required: 'Asset name is required' })}
                />
                {errors.name && <span style={{ color: '#ef4444', fontSize: '0.8rem' }}>{errors.name.message}</span>}
              </div>

              <div>
                <label className="form-label">Asset Category *</label>
                <select className="input-field" {...register('asset_type', { required: true })}>
                  {ASSET_TYPES.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Ticker / Symbol (Optional)</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. RELIANCE, BTC"
                  {...register('symbol')}
                />
              </div>

              {showQtyPriceFields && (
                <>
                  <div>
                    <label className="form-label">Quantity (Optional)</label>
                    <input
                      type="number"
                      step="any"
                      className="input-field"
                      placeholder="e.g. 10"
                      {...register('quantity', {
                        min: { value: 0.000001, message: 'Quantity must be > 0' },
                      })}
                    />
                    {errors.quantity && <span style={{ color: '#ef4444', fontSize: '0.8rem' }}>{errors.quantity.message}</span>}
                  </div>

                  <div>
                    <label className="form-label">Buy Price per Unit (Optional)</label>
                    <input
                      type="number"
                      step="any"
                      className="input-field"
                      placeholder="e.g. 2400.00"
                      {...register('purchase_price', {
                        min: { value: 0, message: 'Price cannot be negative' },
                      })}
                    />
                    {errors.purchase_price && <span style={{ color: '#ef4444', fontSize: '0.8rem' }}>{errors.purchase_price.message}</span>}
                  </div>
                </>
              )}

              <div>
                <label className="form-label">Total Invested Amount (₹) *</label>
                <input
                  type="number"
                  step="any"
                  className="input-field"
                  placeholder="e.g. 24000.00"
                  {...register('invested_amount', {
                    required: 'Invested amount is required',
                    min: { value: 0.01, message: 'Invested amount must be > 0' },
                  })}
                />
                {errors.invested_amount && <span style={{ color: '#ef4444', fontSize: '0.8rem' }}>{errors.invested_amount.message}</span>}
              </div>

              <div>
                <label className="form-label">Current Value (₹) *</label>
                <input
                  type="number"
                  step="any"
                  className="input-field"
                  placeholder="e.g. 28500.00"
                  {...register('current_value', {
                    required: 'Current value is required',
                    min: { value: 0, message: 'Current value cannot be negative' },
                  })}
                />
                {errors.current_value && <span style={{ color: '#ef4444', fontSize: '0.8rem' }}>{errors.current_value.message}</span>}
              </div>

              <div>
                <label className="form-label">Purchase Date *</label>
                <input
                  type="date"
                  className="input-field"
                  {...register('purchase_date', { required: 'Purchase date is required' })}
                />
                {errors.purchase_date && <span style={{ color: '#ef4444', fontSize: '0.8rem' }}>{errors.purchase_date.message}</span>}
              </div>

              <div className="inv-form-full">
                <label className="form-label">Notes (Optional)</label>
                <textarea
                  className="input-field"
                  rows={2}
                  placeholder="Add optional notes or folio number..."
                  {...register('notes')}
                />
              </div>

              <div className="inv-form-full" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                  {actionLoading ? <div className="spinner" /> : editingInv ? 'Save Changes' : 'Add Investment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingId)}
        title="Delete Investment"
        message="Are you sure you want to delete this investment record? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
        loading={actionLoading}
      />
    </div>
  )
}
