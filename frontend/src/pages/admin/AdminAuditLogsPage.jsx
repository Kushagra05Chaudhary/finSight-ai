/**
 * FinSight AI — Admin Audit Logs Viewer
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  ShieldCheck,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  X,
  Code,
} from 'lucide-react'

import { fetchAuditLogs } from '../../store/adminSlice'
import './AdminOverviewPage.css'
import './AdminUsersPage.css'

export default function AdminAuditLogsPage() {
  const dispatch = useDispatch()
  const { auditLogs, loading } = useSelector((state) => state.admin)

  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedLog, setSelectedLog] = useState(null)

  const loadLogs = () => {
    const params = { page }
    if (search.trim()) params.search = search.trim()
    if (actionFilter !== 'all') params.action = actionFilter
    dispatch(fetchAuditLogs(params))
  }

  useEffect(() => {
    loadLogs()
  }, [dispatch, page, actionFilter])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setPage(1)
    loadLogs()
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">System Audit Log Trail</h1>
          <p className="admin-page__subtitle">Immutable security audit record of admin operations, role changes, and system events.</p>
        </div>
      </div>

      {/* Controls Card */}
      <div className="admin-controls-card">
        <form onSubmit={handleSearchSubmit} className="admin-search-form">
          <div className="admin-search-input-wrap">
            <Search size={16} className="admin-search-icon" />
            <input
              type="text"
              className="admin-input admin-search-input"
              placeholder="Search by action, actor email, or target..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="admin-btn admin-btn--primary">Search</button>
        </form>

        <div className="admin-filters-group">
          <select
            className="admin-select"
            value={actionFilter}
            onChange={(e) => { setActionFilter(e.target.value); setPage(1) }}
          >
            <option value="all">All Actions</option>
            <option value="user_activated">User Activated</option>
            <option value="user_deactivated">User Deactivated</option>
            <option value="user_role_changed">Role Changed</option>
            <option value="category_created">Category Created</option>
            <option value="category_updated">Category Updated</option>
            <option value="category_deleted">Category Deleted</option>
            <option value="feedback_updated">Feedback Updated</option>
            <option value="admin_report_exported">Report Exported</option>
          </select>

          <button className="admin-btn admin-btn--secondary" onClick={loadLogs}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="admin-card">
        <div className="admin-card__body admin-card__body--table">
          {auditLogs?.results?.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Actor (Admin)</th>
                  <th>Action</th>
                  <th>Target Type</th>
                  <th>Target ID</th>
                  <th>Timestamp</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.results.map((log) => (
                  <tr key={log.id}>
                    <td>#{log.id}</td>
                    <td className="font-medium">{log.actor_email}</td>
                    <td>
                      <span className="admin-action-badge">{log.action}</span>
                    </td>
                    <td>{log.target_type}</td>
                    <td>{log.target_id || '-'}</td>
                    <td className="text-muted">{new Date(log.created_at).toLocaleString()}</td>
                    <td>
                      <button
                        className="admin-icon-btn"
                        title="View Sanitized Metadata"
                        onClick={() => setSelectedLog(log)}
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="admin-empty-state">No audit logs match your search.</div>
          )}
        </div>

        {/* Pagination Footer */}
        {auditLogs?.count > 20 && (
          <div className="admin-pagination">
            <span className="admin-pagination__info">
              Showing page {page} of {Math.ceil(auditLogs.count / 20)} ({auditLogs.count} total)
            </span>
            <div className="admin-pagination__btns">
              <button
                className="admin-btn admin-btn--secondary"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <button
                className="admin-btn admin-btn--secondary"
                disabled={page * 20 >= auditLogs.count}
                onClick={() => setPage(page + 1)}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Metadata Detail Modal */}
      {selectedLog && (
        <div className="admin-modal-overlay">
          <div className="admin-modal admin-modal--small">
            <div className="admin-modal__header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Code size={18} color="#818cf8" />
                <h3>Audit Log #{selectedLog.id} Metadata</h3>
              </div>
              <button onClick={() => setSelectedLog(null)}><X size={18} /></button>
            </div>
            <div className="admin-modal__body">
              <div className="admin-user-summary-grid" style={{ marginBottom: '14px' }}>
                <div className="admin-summary-item">
                  <span className="admin-summary-item__label">Actor</span>
                  <span className="admin-summary-item__val">{selectedLog.actor_email}</span>
                </div>
                <div className="admin-summary-item">
                  <span className="admin-summary-item__label">Action</span>
                  <span className="admin-summary-item__val">{selectedLog.action}</span>
                </div>
                <div className="admin-summary-item">
                  <span className="admin-summary-item__label">Target</span>
                  <span className="admin-summary-item__val">{selectedLog.target_type} #{selectedLog.target_id}</span>
                </div>
                <div className="admin-summary-item">
                  <span className="admin-summary-item__label">Timestamp</span>
                  <span className="admin-summary-item__val">{new Date(selectedLog.created_at).toLocaleString()}</span>
                </div>
              </div>

              <label className="admin-summary-item__label">Sanitized Payload Metadata</label>
              <pre style={{
                background: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '8px',
                padding: '12px',
                color: '#34d399',
                fontSize: '13px',
                overflowX: 'auto',
                marginTop: '6px'
              }}>
                {JSON.stringify(selectedLog.metadata, null, 2)}
              </pre>
            </div>
            <div className="admin-modal__footer">
              <button className="admin-btn admin-btn--secondary" onClick={() => setSelectedLog(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
