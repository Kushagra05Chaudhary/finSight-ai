/**
 * FinSight AI — Admin Feedback Management Page
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  MessageSquare,
  Search,
  Eye,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CheckCircle,
} from 'lucide-react'

import {
  fetchAdminFeedback,
  updateFeedbackStatus,
  deleteFeedback,
} from '../../store/adminSlice'
import './AdminOverviewPage.css'
import './AdminUsersPage.css'

export default function AdminFeedbackPage() {
  const dispatch = useDispatch()
  const { feedback, loading } = useSelector((state) => state.admin)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)

  const [selectedTicket, setSelectedTicket] = useState(null)
  const [statusForm, setStatusForm] = useState({ status: 'open', admin_notes: '' })
  const [toastMsg, setToastMsg] = useState(null)

  const loadFeedback = () => {
    const params = { page }
    if (search.trim()) params.search = search.trim()
    if (categoryFilter !== 'all') params.category = categoryFilter
    if (statusFilter !== 'all') params.status = statusFilter
    dispatch(fetchAdminFeedback(params))
  }

  useEffect(() => {
    loadFeedback()
  }, [dispatch, page, categoryFilter, statusFilter])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setPage(1)
    loadFeedback()
  }

  const handleOpenDetail = (ticket) => {
    setSelectedTicket(ticket)
    setStatusForm({ status: ticket.status, admin_notes: ticket.admin_notes || '' })
  }

  const handleSaveStatus = (e) => {
    e.preventDefault()
    if (!selectedTicket) return

    dispatch(updateFeedbackStatus({ id: selectedTicket.id, data: statusForm }))
      .unwrap()
      .then((updated) => {
        setToastMsg(`Ticket #${updated.id} status updated to ${updated.status_display}.`)
        setSelectedTicket(null)
      })
      .catch((err) => alert(err))
  }

  const handleDelete = (ticket) => {
    if (!window.confirm(`Are you sure you want to delete feedback #${ticket.id}?`)) return

    dispatch(deleteFeedback(ticket.id))
      .unwrap()
      .then(() => setToastMsg(`Feedback ticket #${ticket.id} deleted.`))
      .catch((err) => alert(err))
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">User Feedback & Support Tickets</h1>
          <p className="admin-page__subtitle">Review bug reports, feature requests, and support tickets submitted by users.</p>
        </div>
      </div>

      {toastMsg && (
        <div className="admin-toast admin-toast--success">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg(null)}><X size={14} /></button>
        </div>
      )}

      {/* Controls Card */}
      <div className="admin-controls-card">
        <form onSubmit={handleSearchSubmit} className="admin-search-form">
          <div className="admin-search-input-wrap">
            <Search size={16} className="admin-search-icon" />
            <input
              type="text"
              className="admin-input admin-search-input"
              placeholder="Search by subject, message, or user email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="admin-btn admin-btn--primary">Search</button>
        </form>

        <div className="admin-filters-group">
          <select
            className="admin-select"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}
          >
            <option value="all">All Categories</option>
            <option value="bug">Bug Report</option>
            <option value="feature_request">Feature Request</option>
            <option value="general">General</option>
            <option value="support">Customer Support</option>
          </select>

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <button className="admin-btn admin-btn--secondary" onClick={loadFeedback}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {/* Feedback Table */}
      <div className="admin-card">
        <div className="admin-card__body admin-card__body--table">
          {feedback?.results?.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>User Email</th>
                  <th>Subject</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {feedback.results.map((fb) => (
                  <tr key={fb.id}>
                    <td>#{fb.id}</td>
                    <td className="font-medium">{fb.user_email}</td>
                    <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {fb.subject}
                    </td>
                    <td><span className="admin-badge-tag">{fb.category_display || fb.category}</span></td>
                    <td>
                      <span className={`admin-status-badge admin-status-badge--${fb.status}`}>
                        {fb.status_display || fb.status}
                      </span>
                    </td>
                    <td className="text-muted">{new Date(fb.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-icon-btn" title="View & Respond" onClick={() => handleOpenDetail(fb)}>
                          <Eye size={15} />
                        </button>
                        <button className="admin-icon-btn admin-icon-btn--danger" title="Delete Ticket" onClick={() => handleDelete(fb)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="admin-empty-state">No user feedback submissions match your query.</div>
          )}
        </div>

        {/* Pagination Footer */}
        {feedback?.count > 20 && (
          <div className="admin-pagination">
            <span className="admin-pagination__info">
              Showing page {page} of {Math.ceil(feedback.count / 20)} ({feedback.count} total)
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
                disabled={page * 20 >= feedback.count}
                onClick={() => setPage(page + 1)}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Ticket Detail & Status Modal */}
      {selectedTicket && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal__header">
              <h3>Support Ticket #{selectedTicket.id}: {selectedTicket.subject}</h3>
              <button onClick={() => setSelectedTicket(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveStatus}>
              <div className="admin-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="admin-user-summary-grid">
                  <div className="admin-summary-item">
                    <span className="admin-summary-item__label">Submitted By</span>
                    <span className="admin-summary-item__val">{selectedTicket.user_full_name} ({selectedTicket.user_email})</span>
                  </div>
                  <div className="admin-summary-item">
                    <span className="admin-summary-item__label">Category</span>
                    <span className="admin-summary-item__val">{selectedTicket.category_display}</span>
                  </div>
                  <div className="admin-summary-item">
                    <span className="admin-summary-item__label">Submission Date</span>
                    <span className="admin-summary-item__val">{new Date(selectedTicket.created_at).toLocaleString()}</span>
                  </div>
                </div>

                <div>
                  <label className="admin-summary-item__label">User Message</label>
                  <div style={{
                    background: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    padding: '12px 14px',
                    fontSize: '14px',
                    color: '#e2e8f0',
                    whiteSpace: 'pre-wrap',
                    marginTop: '6px'
                  }}>
                    {selectedTicket.message}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #334155', paddingTop: '16px' }}>
                  <label className="admin-summary-item__label">Update Ticket Status</label>
                  <select
                    className="admin-select"
                    style={{ width: '100%', marginTop: '6px', marginBottom: '14px' }}
                    value={statusForm.status}
                    onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>

                  <label className="admin-summary-item__label">Admin Internal / Response Notes</label>
                  <textarea
                    className="admin-input"
                    rows={4}
                    style={{ width: '100%', marginTop: '6px', resize: 'vertical' }}
                    placeholder="Enter resolution notes, internal references, or status updates..."
                    value={statusForm.admin_notes}
                    onChange={(e) => setStatusForm({ ...statusForm, admin_notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-modal__footer">
                <button type="button" className="admin-btn admin-btn--secondary" onClick={() => setSelectedTicket(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn--primary">
                  <CheckCircle size={16} /> Save Ticket Updates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
