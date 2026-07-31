/**
 * FinSight AI — Admin User Management Page
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Search,
  UserCheck,
  UserX,
  Shield,
  ShieldOff,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react'

import {
  fetchAdminUsers,
  fetchAdminUserDetail,
  updateUserRole,
  activateUser,
  deactivateUser,
  clearSelectedUser,
} from '../../store/adminSlice'
import { selectUser as selectCurrentUser } from '../../store/authSlice'
import './AdminOverviewPage.css'
import './AdminUsersPage.css'

export default function AdminUsersPage() {
  const dispatch = useDispatch()
  const currentUser = useSelector(selectCurrentUser)
  const { users, selectedUser, loading } = useSelector((state) => state.admin)

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)

  const [confirmModal, setConfirmModal] = useState(null) // { type: 'deactivate'|'role', user }
  const [toastMessage, setToastMessage] = useState(null)

  const loadUsers = () => {
    const params = { page }
    if (search.trim()) params.search = search.trim()
    if (roleFilter !== 'all') params.role = roleFilter
    if (statusFilter !== 'all') params.is_active = statusFilter === 'active'
    dispatch(fetchAdminUsers(params))
  }

  useEffect(() => {
    loadUsers()
  }, [dispatch, page, roleFilter, statusFilter])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setPage(1)
    loadUsers()
  }

  const handleViewDetail = (userId) => {
    dispatch(fetchAdminUserDetail(userId))
  }

  const handleToggleActivate = (userItem) => {
    if (userItem.id === currentUser?.id) {
      setToastMessage({ type: 'error', text: 'You cannot modify your own account status.' })
      return
    }

    if (userItem.is_active) {
      setConfirmModal({ type: 'deactivate', target: userItem })
    } else {
      dispatch(activateUser(userItem.id))
        .unwrap()
        .then(() => setToastMessage({ type: 'success', text: `User ${userItem.email} activated successfully.` }))
        .catch((err) => setToastMessage({ type: 'error', text: err }))
    }
  }

  const handleRoleChange = (userItem) => {
    if (userItem.id === currentUser?.id) {
      setToastMessage({ type: 'error', text: 'You cannot change your own role.' })
      return
    }

    const newRole = userItem.role === 'admin' ? 'user' : 'admin'
    setConfirmModal({ type: 'role', target: userItem, newRole })
  }

  const executeConfirmAction = () => {
    if (!confirmModal) return

    if (confirmModal.type === 'deactivate') {
      dispatch(deactivateUser(confirmModal.target.id))
        .unwrap()
        .then(() => setToastMessage({ type: 'success', text: `User ${confirmModal.target.email} deactivated.` }))
        .catch((err) => setToastMessage({ type: 'error', text: err }))
    } else if (confirmModal.type === 'role') {
      dispatch(updateUserRole({ id: confirmModal.target.id, role: confirmModal.newRole }))
        .unwrap()
        .then(() => setToastMessage({ type: 'success', text: `Updated ${confirmModal.target.email} role to ${confirmModal.newRole}.` }))
        .catch((err) => setToastMessage({ type: 'error', text: err }))
    }

    setConfirmModal(null)
  }

  return (
    <div className="admin-page">
      {/* Top Header */}
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">User Management</h1>
          <p className="admin-page__subtitle">Search, filter, view summaries, update roles, and manage user statuses.</p>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className={`admin-toast admin-toast--${toastMessage.type}`}>
          <span>{toastMessage.text}</span>
          <button onClick={() => setToastMessage(null)}><X size={14} /></button>
        </div>
      )}

      {/* Search & Filters Controls */}
      <div className="admin-controls-card">
        <form onSubmit={handleSearchSubmit} className="admin-search-form">
          <div className="admin-search-input-wrap">
            <Search size={16} className="admin-search-icon" />
            <input
              type="text"
              className="admin-input admin-search-input"
              placeholder="Search by full name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="admin-btn admin-btn--primary">Search</button>
        </form>

        <div className="admin-filters-group">
          <select
            className="admin-select"
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }}
          >
            <option value="all">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          <button className="admin-btn admin-btn--secondary" onClick={loadUsers}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {/* User Table */}
      <div className="admin-card">
        <div className="admin-card__body admin-card__body--table">
          {users?.results?.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Date Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.results.map((usr) => (
                  <tr key={usr.id}>
                    <td>#{usr.id}</td>
                    <td className="font-medium">{usr.full_name}</td>
                    <td>{usr.email}</td>
                    <td>
                      <span className={`admin-role-tag admin-role-tag--${usr.role}`}>
                        {usr.role === 'admin' ? <Shield size={12} /> : null}
                        {usr.role}
                      </span>
                    </td>
                    <td>
                      <span className={`admin-status-pill admin-status-pill--${usr.is_active ? 'active' : 'inactive'}`}>
                        {usr.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-muted">{new Date(usr.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          className="admin-icon-btn"
                          title="View Account Summary"
                          onClick={() => handleViewDetail(usr.id)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className={`admin-icon-btn ${usr.is_active ? 'admin-icon-btn--danger' : 'admin-icon-btn--success'}`}
                          title={usr.is_active ? 'Deactivate User' : 'Activate User'}
                          onClick={() => handleToggleActivate(usr)}
                          disabled={usr.id === currentUser?.id}
                        >
                          {usr.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
                        </button>

                        <button
                          className="admin-icon-btn admin-icon-btn--accent"
                          title={usr.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                          onClick={() => handleRoleChange(usr)}
                          disabled={usr.id === currentUser?.id}
                        >
                          {usr.role === 'admin' ? <ShieldOff size={16} /> : <Shield size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="admin-empty-state">No users match your criteria.</div>
          )}
        </div>

        {/* Pagination Footer */}
        {users?.count > 20 && (
          <div className="admin-pagination">
            <span className="admin-pagination__info">
              Showing page {page} of {Math.ceil(users.count / 20)} ({users.count} total)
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
                disabled={page * 20 >= users.count}
                onClick={() => setPage(page + 1)}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Summary Detail Modal */}
      {selectedUser && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal__header">
              <h3>Account Summary: {selectedUser.full_name}</h3>
              <button onClick={() => dispatch(clearSelectedUser())}><X size={18} /></button>
            </div>
            <div className="admin-modal__body">
              <div className="admin-user-summary-grid">
                <div className="admin-summary-item">
                  <span className="admin-summary-item__label">Email</span>
                  <span className="admin-summary-item__val">{selectedUser.email}</span>
                </div>
                <div className="admin-summary-item">
                  <span className="admin-summary-item__label">Role</span>
                  <span className="admin-summary-item__val">{selectedUser.role}</span>
                </div>
                <div className="admin-summary-item">
                  <span className="admin-summary-item__label">Status</span>
                  <span className="admin-summary-item__val">{selectedUser.is_active ? 'Active' : 'Inactive'}</span>
                </div>
                <div className="admin-summary-item">
                  <span className="admin-summary-item__label">Date Joined</span>
                  <span className="admin-summary-item__val">{new Date(selectedUser.created_at).toLocaleString()}</span>
                </div>
                <div className="admin-summary-item">
                  <span className="admin-summary-item__label">Last Login</span>
                  <span className="admin-summary-item__val">
                    {selectedUser.last_login ? new Date(selectedUser.last_login).toLocaleString() : 'Never'}
                  </span>
                </div>
              </div>

              <h4 style={{ margin: '20px 0 12px 0', fontSize: '14px', color: '#818cf8' }}>High-Level Activity Metrics</h4>
              <div className="admin-metrics-cards">
                <div className="admin-metric-mini-card">
                  <span>Transactions</span>
                  <strong>{selectedUser.summary_metrics?.transaction_count ?? 0}</strong>
                </div>
                <div className="admin-metric-mini-card">
                  <span>Total Income</span>
                  <strong>₹{(selectedUser.summary_metrics?.total_income ?? 0).toLocaleString()}</strong>
                </div>
                <div className="admin-metric-mini-card">
                  <span>Total Expense</span>
                  <strong>₹{(selectedUser.summary_metrics?.total_expense ?? 0).toLocaleString()}</strong>
                </div>
                <div className="admin-metric-mini-card">
                  <span>AI Queries</span>
                  <strong>{selectedUser.summary_metrics?.ai_chat_count ?? 0}</strong>
                </div>
                <div className="admin-metric-mini-card">
                  <span>Receipt Uploads</span>
                  <strong>{selectedUser.summary_metrics?.receipt_count ?? 0}</strong>
                </div>
                <div className="admin-metric-mini-card">
                  <span>Support Tickets</span>
                  <strong>{selectedUser.summary_metrics?.feedback_count ?? 0}</strong>
                </div>
              </div>
            </div>
            <div className="admin-modal__footer">
              <button className="admin-btn admin-btn--secondary" onClick={() => dispatch(clearSelectedUser())}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal admin-modal--small">
            <div className="admin-modal__header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b' }}>
                <AlertTriangle size={20} />
                <h3>Confirm Action</h3>
              </div>
              <button onClick={() => setConfirmModal(null)}><X size={18} /></button>
            </div>
            <div className="admin-modal__body">
              {confirmModal.type === 'deactivate' ? (
                <p>Are you sure you want to deactivate account <strong>{confirmModal.target.email}</strong>? They will be unable to log in until re-activated.</p>
              ) : (
                <p>Are you sure you want to change role of <strong>{confirmModal.target.email}</strong> to <strong>{confirmModal.newRole}</strong>?</p>
              )}
            </div>
            <div className="admin-modal__footer">
              <button className="admin-btn admin-btn--secondary" onClick={() => setConfirmModal(null)}>Cancel</button>
              <button className="admin-btn admin-btn--primary" onClick={executeConfirmAction}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
