/**
 * FinSight AI — Admin Category Management Page
 */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Plus, Edit2, Trash2, X, RefreshCw, AlertCircle } from 'lucide-react'

import {
  fetchAdminCategories,
  createGlobalCategory,
  updateGlobalCategory,
  deleteGlobalCategory,
} from '../../store/adminSlice'
import './AdminOverviewPage.css'
import './AdminUsersPage.css'

export default function AdminCategoriesPage() {
  const dispatch = useDispatch()
  const { categories, loading } = useSelector((state) => state.admin)

  const [activeTab, setActiveTab] = useState('expense')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [formData, setFormData] = useState({ name: '', type: 'expense', color: '#6366f1', icon: 'folder' })
  const [errorMsg, setErrorMsg] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  useEffect(() => {
    dispatch(fetchAdminCategories())
  }, [dispatch])

  const filteredCategories = categories.filter((c) => c.type === activeTab)

  const handleOpenAdd = () => {
    setEditingCategory(null)
    setFormData({ name: '', type: activeTab, color: '#6366f1', icon: 'folder' })
    setErrorMsg(null)
    setModalOpen(true)
  }

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat)
    setFormData({ name: cat.name, type: cat.type, color: cat.color, icon: cat.icon })
    setErrorMsg(null)
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!formData.name.trim()) {
      setErrorMsg('Category name is required.')
      return
    }

    if (editingCategory) {
      dispatch(updateGlobalCategory({ id: editingCategory.id, data: formData }))
        .unwrap()
        .then(() => {
          setSuccessMsg(`Global category "${formData.name}" updated.`)
          setModalOpen(false)
        })
        .catch((err) => setErrorMsg(err))
    } else {
      dispatch(createGlobalCategory({ ...formData, is_default: true }))
        .unwrap()
        .then(() => {
          setSuccessMsg(`Global category "${formData.name}" created.`)
          setModalOpen(false)
        })
        .catch((err) => setErrorMsg(err))
    }
  }

  const handleDelete = (cat) => {
    if (!window.confirm(`Are you sure you want to delete global category "${cat.name}"?`)) return

    dispatch(deleteGlobalCategory(cat.id))
      .unwrap()
      .then(() => setSuccessMsg(`Category "${cat.name}" removed.`))
      .catch((err) => alert(err))
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Global Category Management</h1>
          <p className="admin-page__subtitle">Manage system-wide default income and expense categories.</p>
        </div>
        <div className="admin-page__actions">
          <button className="admin-btn admin-btn--primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Add Global Category
          </button>
          <button className="admin-btn admin-btn--secondary" onClick={() => dispatch(fetchAdminCategories())}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="admin-toast admin-toast--success">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)}><X size={14} /></button>
        </div>
      )}

      {/* Tabs Header */}
      <div className="admin-tabs-row" style={{ display: 'flex', gap: '10px', borderBottom: '1px solid #334155', paddingBottom: '12px' }}>
        <button
          className={`admin-btn ${activeTab === 'expense' ? 'admin-btn--primary' : 'admin-btn--secondary'}`}
          onClick={() => setActiveTab('expense')}
        >
          Expense Categories ({categories.filter((c) => c.type === 'expense').length})
        </button>
        <button
          className={`admin-btn ${activeTab === 'income' ? 'admin-btn--primary' : 'admin-btn--secondary'}`}
          onClick={() => setActiveTab('income')}
        >
          Income Categories ({categories.filter((c) => c.type === 'income').length})
        </button>
      </div>

      {/* Categories Grid */}
      <div className="admin-card">
        <div className="admin-card__body admin-card__body--table">
          {filteredCategories.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Icon / Color</th>
                  <th>Category Name</th>
                  <th>Type</th>
                  <th>Default Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((cat) => (
                  <tr key={cat.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            backgroundColor: cat.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                            fontSize: '12px',
                            fontWeight: '700',
                          }}
                        >
                          {cat.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-muted">{cat.color}</span>
                      </div>
                    </td>
                    <td className="font-medium">{cat.name}</td>
                    <td><span className="admin-badge-tag">{cat.type}</span></td>
                    <td><span className="admin-status-pill admin-status-pill--active">Global Default</span></td>
                    <td className="text-muted">{new Date(cat.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-icon-btn" title="Edit Category" onClick={() => handleOpenEdit(cat)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="admin-icon-btn admin-icon-btn--danger" title="Delete Category" onClick={() => handleDelete(cat)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="admin-empty-state">No global default {activeTab} categories found.</div>
          )}
        </div>
      </div>

      {/* Add / Edit Category Modal */}
      {modalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal admin-modal--small">
            <div className="admin-modal__header">
              <h3>{editingCategory ? 'Edit Global Category' : 'Create Global Category'}</h3>
              <button onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {errorMsg && (
                  <div className="admin-toast admin-toast--error">
                    <AlertCircle size={16} /> <span>{errorMsg}</span>
                  </div>
                )}

                <div>
                  <label className="admin-summary-item__label">Category Name</label>
                  <input
                    type="text"
                    className="admin-input"
                    style={{ width: '100%', marginTop: '6px' }}
                    placeholder="e.g. Health & Wellness"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="admin-summary-item__label">Category Type</label>
                  <select
                    className="admin-select"
                    style={{ width: '100%', marginTop: '6px' }}
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

                <div>
                  <label className="admin-summary-item__label">Color Hex</label>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '6px' }}>
                    <input
                      type="color"
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      style={{ width: '40px', height: '36px', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                    />
                    <input
                      type="text"
                      className="admin-input"
                      style={{ flex: 1 }}
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="admin-modal__footer">
                <button type="button" className="admin-btn admin-btn--secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn--primary">Save Category</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
