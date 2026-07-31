/**
 * FinSight AI — Admin Receipt Processing Usage Analytics
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Receipt, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import { fetchReceiptUsageAnalytics } from '../../store/adminSlice'
import './AdminOverviewPage.css'

export default function AdminReceiptUsagePage() {
  const dispatch = useDispatch()
  const { receiptUsageAnalytics, loading } = useSelector((state) => state.admin)
  const [period, setPeriod] = useState('30d')

  const loadData = () => {
    dispatch(fetchReceiptUsageAnalytics({ period }))
  }

  useEffect(() => {
    loadData()
  }, [dispatch, period])

  const chartData = receiptUsageAnalytics?.upload_chart || []
  const statusBreakdown = receiptUsageAnalytics?.status_breakdown || []

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Receipt Scanner Usage & OCR Metrics</h1>
          <p className="admin-page__subtitle">Track uploaded receipts, status distribution, and processing volume.</p>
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
          <div className="admin-stat-card__icon" style={{ backgroundColor: '#f59e0b20', color: '#f59e0b' }}>
            <Receipt size={20} />
          </div>
          <div className="admin-stat-card__body">
            <span className="admin-stat-card__label">Total Receipts Uploaded</span>
            <span className="admin-stat-card__val">{(receiptUsageAnalytics?.total_uploads ?? 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Uploads Chart */}
      <div className="admin-card">
        <div className="admin-card__header">
          <div className="admin-card__title-group">
            <Receipt size={18} color="#f59e0b" />
            <h3>Daily Receipt Processing Uploads</h3>
          </div>
        </div>
        <div className="admin-card__body admin-chart-container">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="uploads_count" name="Receipt Uploads" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="admin-empty-state">No receipt scans logged in this period.</div>
          )}
        </div>
      </div>

      {/* Processing Status Breakdown Table */}
      <div className="admin-card">
        <div className="admin-card__header">
          <div className="admin-card__title-group">
            <CheckCircle size={18} color="#10b981" />
            <h3>Processing Status Breakdown</h3>
          </div>
        </div>
        <div className="admin-card__body admin-card__body--table">
          {statusBreakdown.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Total Receipts</th>
                </tr>
              </thead>
              <tbody>
                {statusBreakdown.map((sb) => (
                  <tr key={sb.status}>
                    <td className="font-medium" style={{ textTransform: 'capitalize' }}>
                      <span className={`admin-status-badge admin-status-badge--${sb.status === 'confirmed' || sb.status === 'extracted' ? 'resolved' : sb.status === 'failed' ? 'open' : 'in_progress'}`}>
                        {sb.status}
                      </span>
                    </td>
                    <td>{sb.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="admin-empty-state">No status breakdown available.</div>
          )}
        </div>
      </div>
    </div>
  )
}
