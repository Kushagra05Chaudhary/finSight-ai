/**
 * FinSight AI — Categories Page
 * Manage default and custom income & expense categories.
 */

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useForm } from "react-hook-form"
import {
  FolderPlus,
  Tag,
  Plus,
  Edit2,
  Trash2,
  ShieldCheck,
  X,
  Check,
} from "lucide-react"

import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../store/categorySlice"
import ConfirmModal from "../components/ui/ConfirmModal"
import "./CategoriesPage.css"

const COLOR_PALETTE = [
  "#ef4444", "#f97316", "#f59e0b", "#10b981", "#06b6d4",
  "#3b82f6", "#6366f1", "#8b5cf6", "#ec4899", "#6b7280",
]

const ICON_OPTIONS = [
  "utensils", "plane", "film", "shopping-bag", "activity",
  "book-open", "file-text", "credit-card", "home", "fuel",
  "tv", "grid", "briefcase", "laptop", "trending-up", "gift",
  "pie-chart", "plus-circle",
]

export default function CategoriesPage() {
  const dispatch = useDispatch()
  const { items: categories, loading, error } = useSelector((state) => state.categories)

  const [activeTab, setActiveTab] = useState("expense")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onBlur" })

  const selectedColor = watch("color", "#3b82f6")

  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  const openAddModal = (type = activeTab) => {
    setEditingCategory(null)
    reset({
      name: "",
      type: type,
      icon: "tag",
      color: "#3b82f6",
    })
    setModalOpen(true)
  }

  const openEditModal = (cat) => {
    setEditingCategory(cat)
    reset({
      name: cat.name,
      type: cat.type,
      icon: cat.icon,
      color: cat.color,
    })
    setModalOpen(true)
  }

  const onSubmit = async (data) => {
    let res
    if (editingCategory) {
      res = await dispatch(updateCategory({ id: editingCategory.id, data }))
    } else {
      res = await dispatch(createCategory(data))
    }

    if (!res.error) {
      setModalOpen(false)
      reset()
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    await dispatch(deleteCategory(deleteTarget.id))
    setDeleteLoading(false)
    setDeleteTarget(null)
  }

  const filteredCategories = categories.filter((c) => c.type === activeTab)

  return (
    <div className="categories-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header__icon">
          <Tag size={22} />
        </div>
        <div>
          <h1 className="page-header__title">Categories</h1>
          <p className="page-header__sub">Organise your income and expenses with categories</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          style={{ marginLeft: "auto" }}
          onClick={() => openAddModal(activeTab)}
        >
          <Plus size={18} />
          <span>Add Custom Category</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="cat-tabs">
        <button
          type="button"
          className={`cat-tab ${activeTab === "expense" ? "cat-tab--active" : ""}`}
          onClick={() => setActiveTab("expense")}
        >
          <span>Expense Categories</span>
          <span className="cat-tab__count">
            {categories.filter((c) => c.type === "expense").length}
          </span>
        </button>
        <button
          type="button"
          className={`cat-tab ${activeTab === "income" ? "cat-tab--active" : ""}`}
          onClick={() => setActiveTab("income")}
        >
          <span>Income Categories</span>
          <span className="cat-tab__count">
            {categories.filter((c) => c.type === "income").length}
          </span>
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-error" style={{ marginBottom: "var(--space-6)" }}>
          <span>⚠️ {error.message || "An error occurred"}</span>
        </div>
      )}

      {/* Grid List */}
      {loading && categories.length === 0 ? (
        <div style={{ textAlign: "center", padding: "var(--space-12)" }}>
          <div className="spinner spinner--brand" style={{ margin: "0 auto 12px" }} />
          <p style={{ color: "var(--color-text-muted)" }}>Loading categories…</p>
        </div>
      ) : (
        <div className="cat-grid">
          {filteredCategories.map((cat) => (
            <div key={cat.id} className="cat-card">
              <div
                className="cat-card__badge"
                style={{ backgroundColor: `${cat.color}22`, color: cat.color, borderColor: `${cat.color}44` }}
              >
                <Tag size={16} />
              </div>
              <div className="cat-card__content">
                <span className="cat-card__name">{cat.name}</span>
                {cat.is_default ? (
                  <span className="cat-card__tag">
                    <ShieldCheck size={12} /> System Default
                  </span>
                ) : (
                  <span className="cat-card__tag cat-card__tag--custom">Custom</span>
                )}
              </div>
              {!cat.is_default && (
                <div className="cat-card__actions">
                  <button
                    type="button"
                    className="cat-icon-btn"
                    onClick={() => openEditModal(cat)}
                    title="Edit category"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    type="button"
                    className="cat-icon-btn cat-icon-btn--danger"
                    onClick={() => setDeleteTarget(cat)}
                    title="Delete category"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>{editingCategory ? "Edit Category" : "New Custom Category"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="cat-icon-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
              <div className="form-field">
                <label className="form-label">Category Name</label>
                <input
                  type="text"
                  className={`form-input ${errors.name ? "form-input--error" : ""}`}
                  placeholder="e.g. Side Income, Groceries"
                  {...register("name", { required: "Name is required." })}
                />
                {errors.name && <span className="form-error">{errors.name.message}</span>}
              </div>

              <div className="form-field">
                <label className="form-label">Type</label>
                <select className="form-input form-select" {...register("type")}>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">Color Theme</label>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "4px" }}>
                  {COLOR_PALETTE.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setValue("color", hex)}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        backgroundColor: hex,
                        border: selectedColor === hex ? "3px solid #fff" : "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {selectedColor === hex && <Check size={14} color="#fff" />}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-4)" }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {editingCategory ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Items linked to this category may lose their category classification.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteLoading}
      />
    </div>
  )
}
