/**
 * FinSight AI — Admin Platform Analytics & Report Export Page
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  TrendingUp,
  Users,
  ArrowRightLeft,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import {
  fetchOverviewAnalytics,
  fetchUserGrowthAnalytics,
  fetchTransactionAnalytics,
} from '../../store/adminSlice'
import adminService from '../../services/adminService'
import './AdminOverviewPage.css'

export default function AdminAnalyticsPage() {
  const dispatch = useDispatch()
  const { overview, userAnalytics, transactionAnalytics, loading } = useSelector(
    (state) => state.admin
  )

  const [period, setPeriod] = useState('30d')
  const [exporting, setExporting] = useState(false)

  const loadData = () => {
    dispatch(fetchOverviewAnalytics({ period }))
    dispatch(fetchUserGrowthAnalytics({ period }))
    dispatch(fetchTransactionAnalytics({ period }))
  }

  useEffect(() => {
    loadData()
  }, [dispatch, period])

  const handleExport = async (format) => {
    try {
      setExporting(true)
      const res = await adminService.exportAdminReport(format, { period })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `finsight_platform_report_${period}.${format}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      alert('Failed to export platform report.')
    } finally {
      setExporting(false)
    }
  }

  const userChartData = userAnalytics?.user_growth_chart || []
  const activityChartData = transactionAnalytics?.activity_chart || []

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Platform System Analytics</h1>
          <p className="admin-page__subtitle">Comprehensive usage insights, system volume trends, and report downloads.</p>
        </div>
        <div className="admin-page__actions">
          <select
            className="admin-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>

          <button
            className="admin-btn admin-btn--primary"
            onClick={() => handleExport('csv')}
            disabled={exporting}
          >
            <FileText size={16} /> Export CSV
          </button>

          <button
            className="admin-btn admin-btn--secondary"
            onClick={() => handleExport('xlsx')}
            disabled={exporting}
          >
            <FileSpreadsheet size={16} /> Export Excel
          </button>

          <button className="admin-btn admin-btn--secondary" onClick={loadData}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon" style={{ backgroundColor: '#6366f120', color: '#6366f1' }}>
            <Users size={20} />
          </div>
          <div className="admin-stat-card__body">
            <span className="admin-stat-card__label">Total Registered Users</span>
            <span className="admin-stat-card__val">{(overview?.total_users ?? 0).toLocaleString()}</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-card__icon" style={{ backgroundColor: '#10b98120', color: '#10b981' }}>
            <TrendingUp size={20} />
          </div>
          <div className="admin-stat-card__body">
            <span className="admin-stat-card__label">Active Users</span>
            <span className="admin-stat-card__val">{(overview?.active_users ?? 0).toLocaleString()}</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-card__icon" style={{ backgroundColor: '#8b5cf620', color: '#8b5cf6' }}>
            <ArrowRightLeft size={20} />
          </div>
          <div className="admin-stat-card__body">
            <span className="admin-stat-card__label">Total Transactions Logged</span>
            <span className="admin-stat-card__val">{(overview?.total_transactions ?? 0).toLocaleString()}</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-card__icon" style={{ backgroundColor: '#f59e0b20', color: '#f59e0b' }}>
            <BarChart3 size={20} />
          </div>
          <div className="admin-stat-card__body">
            <span className="admin-stat-card__label">New Users ({period})</span>
            <span className="admin-stat-card__val">{(overview?.new_users ?? 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Detailed Charts */}
      <div className="admin-charts-grid">
        <div className="admin-card">
          <div className="admin-card__header">
            <div className="admin-card__title-group">
              <TrendingUp size={18} color="#6366f1" />
              <h3>User Registration Trends</h3>
            </div>
          </div>
          <div className="admin-card__body admin-chart-container">
            {userChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={userChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="userGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', borderRadius: '8px', color: '#fff' }} />
                  <Area type="monotone" dataKey="new_users" name="New Registrations" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#userGrad2)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="admin-empty-state">No registration data available for this timeframe.</div>
            )}
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-card__header">
            <div className="admin-card__title-group">
              <ArrowRightLeft size={18} color="#10b981" />
              <h3>Income vs Expense Activity Frequency</h3>
            </div>
          </div>
          <div className="admin-card__body admin-chart-container">
            {activityChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={activityChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', borderRadius: '8px', color: '#fff' }} />
                  <Bar dataKey="income_count" name="Income Entries" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense_count" name="Expense Entries" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="admin-empty-state">No transaction records logged in this timeframe.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
