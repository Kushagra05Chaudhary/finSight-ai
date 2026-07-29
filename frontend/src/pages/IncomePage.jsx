/**
 * FinSight AI — Income Page
 * Log and manage personal income records.
 */

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useForm } from "react-hook-form"
import {
  TrendingUp,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  Edit2,
  Trash2,
  Calendar,
  X,
  CheckCircle2,
} from "lucide-react"

import {
  fetchIncomes,
  createIncome,
  updateIncome,
  deleteIncome,
} from "../store/incomeSlice"
import { fetchCategories } from "../store/categorySlice"
import Pagination from "../components/ui/Pagination"
import ConfirmModal from "../components/ui/ConfirmModal"
import "./IncomePage.css"

export default function IncomePage() {
  const dispatch = useDispatch()
  const { items: incomes, count, page, totalPages, loading, error } = useSelector((state) => state.income)
  const { items: categories } = useSelector((state) => state.categories)
  const user = useSelector((state) => state.auth.user)

  // Filters & State
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [ordering, setOrdering] = useState("-date")
  const [currentPage, setCurrentPage] = useState(1)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingIncome, setEditingIncome] = useState(null)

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
    dispatch(fetchIncomes({
      page: currentPage,
      search: search || undefined,
      category: selectedCategory || undefined,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      ordering: ordering,
    }))
  }

  useEffect(() => {
    dispatch(fetchCategories({ type: "income" }))
  }, [dispatch])

  useEffect(() => {
    loadData()
  }, [dispatch, currentPage, search, selectedCategory, startDate, endDate, ordering])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(""), 3500)
  }

  const openAddModal = () => {
    setEditingIncome(null)
    const today = new Date().toISOString().split("T")[0]
    const incomeCats = categories.filter((c) => c.type === "income")
    reset({
      amount: "",
      source: "",
      category: incomeCats[0]?.id || "",
      date: today,
      notes: "",
    })
    setModalOpen(true)
  }

  const openEditModal = (inc) => {
    setEditingIncome(inc)
    reset({
      amount: inc.amount,
      source: inc.source,
      category: inc.category,
      date: inc.date,
      notes: inc.notes || "",
    })
    setModalOpen(true)
  }

  const onSubmit = async (data) => {
    let res
    if (editingIncome) {
      res = await dispatch(updateIncome({ id: editingIncome.id, data }))
    } else {
      res = await dispatch(createIncome(data))
    }

    if (!res.error) {
      setModalOpen(false)
      showToast(editingIncome ? "Income record updated." : "Income record added.")
      loadData()
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    await dispatch(deleteIncome(deleteTarget.id))
    setDeleteLoading(false)
    setDeleteTarget(null)
    showToast("Income record deleted.")
    loadData()
  }

  const incomeCategories = categories.filter((c) => c.type === "income")

  return (
    <div className="income-page">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="alert alert-success toast-banner">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="page-header">
        <div className="page-header__icon" style={{ background: "hsla(160, 84%, 39%, 0.1)", color: "var(--color-brand-accent-light)" }}>
          <TrendingUp size={22} />
        </div>
        <div>
          <h1 className="page-header__title">Income</h1>
          <p className="page-header__sub">Track and manage your earnings</p>
        </div>
        <button type="button" className="btn btn-primary" style={{ marginLeft: "auto" }} onClick={openAddModal}>
          <Plus size={18} />
          <span>Add Income</span>
        </button>
      </div>

      {/* Toolbar / Filters */}
      <div className="filter-bar">
        <div className="filter-search">
          <Search size={16} className="filter-icon" />
          <input
            type="text"
            className="form-input filter-input"
            placeholder="Search source or notes…"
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
            {incomeCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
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
          <span>⚠️ {error.message || "Failed to load income data."}</span>
        </div>
      )}

      {/* Table */}
      {loading && incomes.length === 0 ? (
        <div style={{ textAlign: "center", padding: "var(--space-12)" }}>
          <div className="spinner spinner--brand" style={{ margin: "0 auto 12px" }} />
          <p style={{ color: "var(--color-text-muted)" }}>Loading earnings…</p>
        </div>
      ) : incomes.length === 0 ? (
        <div className="empty-state">
          <TrendingUp size={48} color="var(--color-text-muted)" />
          <h3>No income records found</h3>
          <p>Add your first earning record or change filter criteria.</p>
          <button type="button" className="btn btn-primary" onClick={openAddModal} style={{ marginTop: "12px" }}>
            <Plus size={16} /> Add Income
          </button>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {incomes.map((inc) => (
                <tr key={inc.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{inc.source}</div>
                    {inc.notes && <div style={{ fontSize: "0.78rem", color: "var(--color-text-muted)" }}>{inc.notes}</div>}
                  </td>
                  <td>
                    <span
                      className="table-pill"
                      style={{
                        backgroundColor: `${inc.category_details?.color || "#6b7280"}22`,
                        color: inc.category_details?.color || "#6b7280",
                      }}
                    >
                      {inc.category_details?.name || "Income"}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem", color: "var(--color-text-secondary)" }}>
                      <Calendar size={13} /> {inc.date}
                    </div>
                  </td>
                  <td style={{ fontWeight: 700, color: "var(--color-brand-accent-light)", fontSize: "1.05rem" }}>
                    + {user?.currency || "INR"} {Number(inc.amount).toLocaleString()}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button type="button" className="cat-icon-btn" onClick={() => openEditModal(inc)}>
                      <Edit2 size={15} />
                    </button>
                    <button type="button" className="cat-icon-btn cat-icon-btn--danger" onClick={() => setDeleteTarget(inc)}>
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
              <h3>{editingIncome ? "Edit Income Record" : "Add Income Record"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="cat-icon-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
              <div className="form-field">
                <label className="form-label">Income Source</label>
                <input
                  type="text"
                  className={`form-input ${errors.source ? "form-input--error" : ""}`}
                  placeholder="e.g. Monthly Salary, Client Project"
                  {...register("source", { required: "Source is required." })}
                />
                {errors.source && <span className="form-error">{errors.source.message}</span>}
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
                  {incomeCategories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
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
                <label className="form-label">Notes (Optional)</label>
                <textarea
                  className="form-input"
                  rows="3"
                  placeholder="Additional details..."
                  {...register("notes")}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)", marginTop: "var(--space-4)" }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {editingIncome ? "Save Changes" : "Add Income"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Income Record"
        message={`Are you sure you want to delete "${deleteTarget?.source}" (₹${deleteTarget?.amount})? This will also remove it from your transaction history.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteLoading}
      />
    </div>
  )
}
