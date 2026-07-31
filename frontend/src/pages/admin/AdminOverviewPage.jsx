/**
 * FinSight AI — Admin Console Overview Dashboard
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  Users,
  UserCheck,
  UserPlus,
  ArrowRightLeft,
  Bot,
  Receipt,
  MessageSquare,
  RefreshCw,
  Clock,
  ChevronRight,
  TrendingUp,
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
  fetchAdminFeedback,
  fetchAuditLogs,
} from '../../store/adminSlice'
import './AdminOverviewPage.css'

export default function AdminOverviewPage() {
  const dispatch = useDispatch()
  const { overview, userAnalytics, transactionAnalytics, feedback, auditLogs, loading } = useSelector(
    (state) => state.admin
  )

  const [period, setPeriod] = useState('30d')

  const loadData = () => {
    dispatch(fetchOverviewAnalytics({ period }))
    dispatch(fetchUserGrowthAnalytics({ period }))
    dispatch(fetchTransactionAnalytics({ period }))
    dispatch(fetchAdminFeedback({ page_size: 5 }))
    dispatch(fetchAuditLogs({ page_size: 5 }))
  }

  useEffect(() => {
    loadData()
  }, [dispatch, period])

  const stats = [
    { label: 'Total Users', val: overview?.total_users ?? 0, icon: Users, color: '#6366f1' },
    { label: 'Active Users', val: overview?.active_users ?? 0, icon: UserCheck, color: '#10b981' },
    { label: 'New Users', val: overview?.new_users ?? 0, icon: UserPlus, color: '#3b82f6' },
    { label: 'Transactions', val: overview?.total_transactions ?? 0, icon: ArrowRightLeft, color: '#8b5cf6' },
    { label: 'AI Chats', val: overview?.total_ai_chats ?? 0, icon: Bot, color: '#ec4899' },
    { label: 'Receipt Uploads', val: overview?.total_receipt_uploads ?? 0, icon: Receipt, color: '#f59e0b' },
    { label: 'Open Feedback', val: overview?.open_feedback_count ?? 0, icon: MessageSquare, color: '#ef4444' },
  ]

  const growthChartData = userAnalytics?.user_growth_chart || []
  const activityChartData = transactionAnalytics?.activity_chart || []
  const recentFeedback = feedback?.results?.slice(0, 5) || []
  const recentAudit = auditLogs?.results?.slice(0, 5) || []

  return (
    <div className="admin-page">
      {/* Top Banner */}
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Platform Overview</h1>
          <p className="admin-page__subtitle">Real-time system statistics, user growth, and activity metrics.</p>
        </div>
        <div className="admin-page__actions">
          <select
            className="admin-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            aria-label="Select date range"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>

          <button className="admin-btn admin-btn--secondary" onClick={loadData} title="Refresh data">
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Cards Grid */}
      <div className="admin-stats-grid">
        {stats.map((st) => {
          const Icon = st.icon
          return (
            <div key={st.label} className="admin-stat-card">
              <div className="admin-stat-card__icon" style={{ backgroundColor: `${st.color}20`, color: st.color }}>
                <Icon size={20} />
              </div>
              <div className="admin-stat-card__body">
                <span className="admin-stat-card__label">{st.label}</span>
                <span className="admin-stat-card__val">{st.val.toLocaleString()}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="admin-charts-grid">
        {/* User Growth Chart */}
        <div className="admin-card">
          <div className="admin-card__header">
            <div className="admin-card__title-group">
              <TrendingUp size={18} color="#6366f1" />
              <h3>User Registration Growth</h3>
            </div>
            <Link to="/admin/analytics" className="admin-card__link">View Analytics <ChevronRight size={14} /></Link>
          </div>
          <div className="admin-card__body admin-chart-container">
            {growthChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={growthChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', borderRadius: '8px', color: '#fff' }} />
                  <Area type="monotone" dataKey="new_users" name="New Users" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#userGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="admin-empty-state">No user registration activity recorded in this period.</div>
            )}
          </div>
        </div>

        {/* Transaction Volume Chart */}
        <div className="admin-card">
          <div className="admin-card__header">
            <div className="admin-card__title-group">
              <ArrowRightLeft size={18} color="#10b981" />
              <h3>Platform Transaction Volume</h3>
            </div>
            <Link to="/admin/analytics" className="admin-card__link">View Activity <ChevronRight size={14} /></Link>
          </div>
          <div className="admin-card__body admin-chart-container">
            {activityChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={activityChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', borderRadius: '8px', color: '#fff' }} />
                  <Bar dataKey="income_count" name="Income Records" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense_count" name="Expense Records" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="admin-empty-state">No transaction records logged in this period.</div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Feedback & Audit Trail */}
      <div className="admin-tables-grid">
        {/* Recent Feedback */}
        <div className="admin-card">
          <div className="admin-card__header">
            <div className="admin-card__title-group">
              <MessageSquare size={18} color="#3b82f6" />
              <h3>Recent User Feedback</h3>
            </div>
            <Link to="/admin/feedback" className="admin-card__link">Manage Feedback <ChevronRight size={14} /></Link>
          </div>
          <div className="admin-card__body admin-card__body--table">
            {recentFeedback.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Subject</th>
                    <th>Category</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentFeedback.map((item) => (
                    <tr key={item.id}>
                      <td className="font-medium">{item.user_email}</td>
                      <td>{item.subject}</td>
                      <td>
                        <span className="admin-badge-tag">{item.category_display || item.category}</span>
                      </td>
                      <td>
                        <span className={`admin-status-badge admin-status-badge--${item.status}`}>
                          {item.status_display || item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="admin-empty-state">No feedback submissions found.</div>
            )}
          </div>
        </div>

        {/* Recent Audit Log */}
        <div className="admin-card">
          <div className="admin-card__header">
            <div className="admin-card__title-group">
              <Clock size={18} color="#8b5cf6" />
              <h3>Recent Audit Trail</h3>
            </div>
            <Link to="/admin/audit-logs" className="admin-card__link">View All Audit Logs <ChevronRight size={14} /></Link>
          </div>
          <div className="admin-card__body admin-card__body--table">
            {recentAudit.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Target</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAudit.map((log) => (
                    <tr key={log.id}>
                      <td className="font-medium">{log.actor_email}</td>
                      <td>
                        <span className="admin-action-badge">{log.action}</span>
                      </td>
                      <td>{log.target_type} {log.target_id ? `#${log.target_id}` : ''}</td>
                      <td className="text-muted">{new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="admin-empty-state">No audit logs recorded yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
