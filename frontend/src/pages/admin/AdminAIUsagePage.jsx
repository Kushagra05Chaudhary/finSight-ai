/**
 * FinSight AI — Admin AI Advisor Usage Analytics
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Bot, Users, RefreshCw } from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import { fetchAIUsageAnalytics } from '../../store/adminSlice'
import './AdminOverviewPage.css'

export default function AdminAIUsagePage() {
  const dispatch = useDispatch()
  const { aiUsageAnalytics, loading } = useSelector((state) => state.admin)
  const [period, setPeriod] = useState('30d')

  const loadData = () => {
    dispatch(fetchAIUsageAnalytics({ period }))
  }

  useEffect(() => {
    loadData()
  }, [dispatch, period])

  const chartData = aiUsageAnalytics?.usage_chart || []

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">AI Advisor Usage & Analytics</h1>
          <p className="admin-page__subtitle">Track user interaction volume, query frequency, and AI usage metrics.</p>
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
          <button className="admin-btn admin-btn--secondary" onClick={loadData}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon" style={{ backgroundColor: '#ec489920', color: '#ec4899' }}>
            <Bot size={20} />
          </div>
          <div className="admin-stat-card__body">
            <span className="admin-stat-card__label">Total AI Queries ({period})</span>
            <span className="admin-stat-card__val">{(aiUsageAnalytics?.total_chats ?? 0).toLocaleString()}</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-card__icon" style={{ backgroundColor: '#6366f120', color: '#6366f1' }}>
            <Users size={20} />
          </div>
          <div className="admin-stat-card__body">
            <span className="admin-stat-card__label">Active AI Users ({period})</span>
            <span className="admin-stat-card__val">{(aiUsageAnalytics?.active_ai_users ?? 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__header">
          <div className="admin-card__title-group">
            <Bot size={18} color="#ec4899" />
            <h3>Daily AI Query Volume</h3>
          </div>
        </div>
        <div className="admin-card__body admin-chart-container">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', borderRadius: '8px', color: '#fff' }} />
                <Area type="monotone" dataKey="chats_count" name="AI Queries" stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#aiGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="admin-empty-state">No AI Advisor query activity logged in this period.</div>
          )}
        </div>
      </div>
    </div>
  )
}
