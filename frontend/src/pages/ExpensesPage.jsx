/**
 * FinSight AI — Expenses Page
 * Log and manage personal expense records with receipt attachments.
 */

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useForm } from "react-hook-form"
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  Edit2,
  Trash2,
  Calendar,
  Paperclip,
  X,
  CheckCircle2,
  FileText,
} from "lucide-react"

import {
  fetchExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../store/expenseSlice"
import { fetchCategories } from "../store/categorySlice"
import Pagination from "../components/ui/Pagination"
import ConfirmModal from "../components/ui/ConfirmModal"
import "./ExpensesPage.css"

const PAYMENT_METHODS = [
  { id: "cash", label: "Cash" },
  { id: "card", label: "Card" },
  { id: "UPI", label: "UPI" },
  { id: "bank_transfer", label: "Bank Transfer" },
  { id: "wallet", label: "Wallet" },
  { id: "other", label: "Other" },
]

export default function ExpensesPage() {
  const dispatch = useDispatch()
  const { items: expenses, count, page, totalPages, loading, error } = useSelector((state) => state.expenses)
  const { items: categories } = useSelector((state) => state.categories)
  const user = useSelector((state) => state.auth.user)

  // Filters & State
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [ordering, setOrdering] = useState("-date")
  const [currentPage, setCurrentPage] = useState(1)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [toastMessage, setToastMessage] = useState("")

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onBlur" })

  const loadData = () => {
    dispatch(fetchExpenses({
      page: currentPage,
      search: search || undefined,
      category: selectedCategory || undefined,
      payment_method: paymentMethod || undefined,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      ordering: ordering,
    }))
  }

  useEffect(() => {
    dispatch(fetchCategories({ type: "expense" }))
  }, [dispatch])

  useEffect(() => {
    loadData()
  }, [dispatch, currentPage, search, selectedCategory, paymentMethod, startDate, endDate, ordering])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(""), 3500)
  }

  const openAddModal = () => {
    setEditingExpense(null)
    const today = new Date().toISOString().split("T")[0]
    const expenseCats = categories.filter((c) => c.type === "expense")
    reset({
      title: "",
      amount: "",
      category: expenseCats[0]?.id || "",
      date: today,
      payment_method: "cash",
      notes: "",
      receipt: null,
    })
    setModalOpen(true)
  }

  const openEditModal = (exp) => {
    setEditingExpense(exp)
    reset({
      title: exp.title,
      amount: exp.amount,
      category: exp.category,
      date: exp.date,
      payment_method: exp.payment_method || "cash",
      notes: exp.notes || "",
      receipt: null,
    })
    setModalOpen(true)
  }

  const onSubmit = async (data) => {
    const formData = new FormData()
    formData.append("title", data.title)
    formData.append("amount", data.amount)
    formData.append("category", data.category)
    formData.append("date", data.date)
    formData.append("payment_method", data.payment_method)
    if (data.notes) formData.append("notes", data.notes)
    if (data.receipt && data.receipt[0]) {
      formData.append("receipt", data.receipt[0])
    }

    let res
    if (editingExpense) {
      res = await dispatch(updateExpense({ id: editingExpense.id, data: formData }))
    } else {
      res = await dispatch(createExpense(formData))
    }

    if (!res.error) {
      setModalOpen(false)
      showToast(editingExpense ? "Expense updated." : "Expense added.")
      loadData()
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    await dispatch(deleteExpense(deleteTarget.id))
    setDeleteLoading(false)
    setDeleteTarget(null)
    showToast("Expense deleted.")
    loadData()
  }

  const expenseCategories = categories.filter((c) => c.type === "expense")

  return (
    <div className="expenses-page">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="alert alert-success toast-banner">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="page-header">
        <div className="page-header__icon" style={{ background: "hsla(0, 76%, 55%, 0.1)", color: "var(--color-brand-danger-light)" }}>
          <CreditCard size={22} />
        </div>
        <div>
          <h1 className="page-header__title">Expenses</h1>
          <p className="page-header__sub">Track and manage your spending</p>
        </div>
        <button type="button" className="btn btn-primary" style={{ marginLeft: "auto" }} onClick={openAddModal}>
          <Plus size={18} />
          <span>Add Expense</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-search">
          <Search size={16} className="filter-icon" />
          <input
            type="text"
            className="form-input filter-input"
            placeholder="Search title or notes…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1) }}
          />
        </div>

        <div className="filter-select-group">
          <Filter size={16} className="filter-icon" />
          <select
            className="form-input filter-select"
            value={selectedCategory}
            onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1) }}
          >
            <option value="">All Categories</option>
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select
            className="form-input filter-select"
            value={paymentMethod}
            onChange={(e) => { setPaymentMethod(e.target.value); setCurrentPage(1) }}
          >
            <option value="">All Payment Methods</option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>

          <input
            type="date"
            className="form-input filter-date"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); setCurrentPage(1) }}
            title="Start Date"
          />
          <input
            type="date"
            className="form-input filter-date"
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); setCurrentPage(1) }}
            title="End Date"
          />

          <ArrowUpDown size={16} className="filter-icon" />
          <select
            className="form-input filter-select"
            value={ordering}
            onChange={(e) => setOrdering(e.target.value)}
          >
            <option value="-date">Newest Date</option>
            <option value="date">Oldest Date</option>
            <option value="-amount">Highest Amount</option>
            <option value="amount">Lowest Amount</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-error">
          <span>⚠️ {error.message || "Failed to load expenses."}</span>
        </div>
      )}

      {/* Table */}
      {loading && expenses.length === 0 ? (
        <div style={{ textAlign: "center", padding: "var(--space-12)" }}>
          <div className="spinner spinner--brand" style={{ margin: "0 auto 12px" }} />
          <p style={{ color: "var(--color-text-muted)" }}>Loading expenses…</p>
        </div>
      ) : expenses.length === 0 ? (
        <div className="empty-state">
          <CreditCard size={48} color="var(--color-text-muted)" />
          <h3>No expense records found</h3>
          <p>Log your first expense or clear search filters.</p>
          <button type="button" className="btn btn-primary" onClick={openAddModal} style={{ marginTop: "12px" }}>
            <Plus size={16} /> Add Expense
          </button>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Method</th>
                <th>Date</th>
                <th>Receipt</th>
                <th>Amount</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp) => (
                <tr key={exp.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{exp.title}</div>
                    {exp.notes && <div style={{ fontSize: "0.78rem", color: "var(--color-text-muted)" }}>{exp.notes}</div>}
                  </td>
                  <td>
                    <span
                      className="table-pill"
                      style={{
                        backgroundColor: `${exp.category_details?.color || "#6b7280"}22`,
                        color: exp.category_details?.color || "#6b7280",
                      }}
                    >
                      {exp.category_details?.name || "Expense"}
                    </span>
                  </td>
                  <td>
                    <span style={{ textTransform: "capitalize", fontSize: "0.85rem" }}>
                      {exp.payment_method?.replace("_", " ")}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem", color: "var(--color-text-secondary)" }}>
                      <Calendar size={13} /> {exp.date}
                    </div>
                  </td>
                  <td>
                    {exp.receipt ? (
                      <a
                        href={exp.receipt}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--color-brand-primary-light)", fontSize: "0.82rem", textDecoration: "none" }}
                      >
                        <FileText size={14} /> Receipt
                      </a>
                    ) : (
                      <span style={{ color: "var(--color-text-disabled)", fontSize: "0.82rem" }}>—</span>
                    )}
                  </td>
                  <td style={{ fontWeight: 700, color: "var(--color-brand-danger-light)", fontSize: "1.05rem" }}>
                    - {user?.currency || "INR"} {Number(exp.amount).toLocaleString()}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button type="button" className="cat-icon-btn" onClick={() => openEditModal(exp)}>
                      <Edit2 size={15} />
                    </button>
                    <button type="button" className="cat-icon-btn cat-icon-btn--danger" onClick={() => setDeleteTarget(exp)}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        totalCount={count}
        onPageChange={(p) => setCurrentPage(p)}
      />

      {/* Modal Form */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>{editingExpense ? "Edit Expense Record" : "Add Expense Record"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="cat-icon-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
              <div className="form-field">
                <label className="form-label">Expense Title</label>
                <input
                  type="text"
                  className={`form-input ${errors.title ? "form-input--error" : ""}`}
                  placeholder="e.g. Dinner, Grocery, Flight"
                  {...register("title", { required: "Title is required." })}
                />
                {errors.title && <span className="form-error">{errors.title.message}</span>}
              </div>

              <div className="form-field">
                <label className="form-label">Amount ({user?.currency || "INR"})</label>
                <input
                  type="number"
                  step="0.01"
                  className={`form-input ${errors.amount ? "form-input--error" : ""}`}
                  placeholder="0.00"
                  {...register("amount", { required: "Amount is required.", min: { value: 0.01, message: "Must be greater than 0." } })}
                />
                {errors.amount && <span className="form-error">{errors.amount.message}</span>}
              </div>

              <div className="form-field">
                <label className="form-label">Category</label>
                <select className="form-input form-select" {...register("category", { required: "Category is required." })}>
                  {expenseCategories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">Payment Method</label>
                <select className="form-input form-select" {...register("payment_method")}>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className={`form-input ${errors.date ? "form-input--error" : ""}`}
                  {...register("date", { required: "Date is required." })}
                />
                {errors.date && <span className="form-error">{errors.date.message}</span>}
              </div>

              <div className="form-field">
                <label className="form-label">Receipt File (Optional - PNG, JPG, WEBP, PDF &lt; 5MB)</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,application/pdf"
                  className="form-input"
                  {...register("receipt")}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Notes (Optional)</label>
                <textarea
                  className="form-input"
                  rows="2"
                  placeholder="Additional notes..."
                  {...register("notes")}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-4)" }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {editingExpense ? "Save Changes" : "Add Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Expense Record"
        message={`Are you sure you want to delete "${deleteTarget?.title}" (₹${deleteTarget?.amount})? This will also remove it from your transaction history.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteLoading}
      />
    </div>
  )
}
