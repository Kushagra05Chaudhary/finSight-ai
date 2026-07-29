/**
 * FinSight AI — Unified Transactions Page
 * Unified view of all income & expense records.
 */

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import {
  ListFilter,
  Search,
  Filter,
  ArrowUpDown,
  TrendingUp,
  CreditCard,
  Calendar,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react"

import { fetchTransactions } from "../store/transactionSlice"
import { fetchCategories } from "../store/categorySlice"
import Pagination from "../components/ui/Pagination"
import "./TransactionsPage.css"

export default function TransactionsPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items: transactions, count, page, totalPages, loading, error } = useSelector((state) => state.transactions)
  const { items: categories } = useSelector((state) => state.categories)
  const user = useSelector((state) => state.auth.user)

  // Filters
  const [search, setSearch] = useState("")
  const [txType, setTxType] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [ordering, setOrdering] = useState("-date")
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  useEffect(() => {
    dispatch(fetchTransactions({
      page: currentPage,
      search: search || undefined,
      transaction_type: txType || undefined,
      category: selectedCategory || undefined,
      payment_method: paymentMethod || undefined,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      ordering: ordering,
    }))
  }, [dispatch, currentPage, search, txType, selectedCategory, paymentMethod, startDate, endDate, ordering])

  return (
    <div className="transactions-page">
      {/* Header */}
      <div className="page-header">
        <div className="page-header__icon">
          <ListFilter size={22} />
        </div>
        <div>
          <h1 className="page-header__title">Transactions</h1>
          <p className="page-header__sub">Unified log of all your income and expenses</p>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: "var(--space-2)" }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate("/income")}>
            <TrendingUp size={16} color="var(--color-brand-accent-light)" />
            <span>Add Income</span>
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate("/expenses")}>
            <CreditCard size={16} color="var(--color-brand-danger-light)" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-search">
          <Search size={16} className="filter-icon" />
          <input
            type="text"
            className="form-input filter-input"
            placeholder="Search transaction title or category…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1) }}
          />
        </div>

        <div className="filter-select-group">
          <Filter size={16} className="filter-icon" />
          <select
            className="form-input filter-select"
            value={txType}
            onChange={(e) => { setTxType(e.target.value); setCurrentPage(1) }}
          >
            <option value="">All Types</option>
            <option value="income">Income Only</option>
            <option value="expense">Expense Only</option>
          </select>

          <select
            className="form-input filter-select"
            value={selectedCategory}
            onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1) }}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                [{c.type.toUpperCase()}] {c.name}
              </option>
            ))}
          </select>

          <select
            className="form-input filter-select"
            value={paymentMethod}
            onChange={(e) => { setPaymentMethod(e.target.value); setCurrentPage(1) }}
          >
            <option value="">All Methods</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="UPI">UPI</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="wallet">Wallet</option>
            <option value="other">Other</option>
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
          <span>⚠️ {error.message || "Failed to load transactions."}</span>
        </div>
      )}

      {/* Table */}
      {loading && transactions.length === 0 ? (
        <div style={{ textAlign: "center", padding: "var(--space-12)" }}>
          <div className="spinner spinner--brand" style={{ margin: "0 auto 12px" }} />
          <p style={{ color: "var(--color-text-muted)" }}>Loading history…</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="empty-state">
          <ListFilter size={48} color="var(--color-text-muted)" />
          <h3>No transactions recorded</h3>
          <p>Logged income and expenses will automatically appear here.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Title</th>
                <th>Category</th>
                <th>Method</th>
                <th>Date</th>
                <th style={{ textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => {
                const isIncome = tx.transaction_type === "income"
                return (
                  <tr key={tx.id}>
                    <td>
                      <span
                        className="tx-badge"
                        style={{
                          backgroundColor: isIncome ? "hsla(160, 84%, 39%, 0.12)" : "hsla(0, 76%, 55%, 0.12)",
                          color: isIncome ? "var(--color-brand-accent-light)" : "var(--color-brand-danger-light)",
                        }}
                      >
                        {isIncome ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                        {isIncome ? "Income" : "Expense"}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{tx.title}</td>
                    <td>
                      <span
                        className="table-pill"
                        style={{
                          backgroundColor: `${tx.category_details?.color || "#6b7280"}22`,
                          color: tx.category_details?.color || "#6b7280",
                        }}
                      >
                        {tx.category_details?.name || "Uncategorised"}
                      </span>
                    </td>
                    <td style={{ fontSize: "0.85rem", textTransform: "capitalize" }}>
                      {tx.payment_method ? tx.payment_method.replace("_", " ") : "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem", color: "var(--color-text-secondary)" }}>
                        <Calendar size={13} /> {tx.date}
                      </div>
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        fontWeight: 700,
                        fontSize: "1.05rem",
                        color: isIncome ? "var(--color-brand-accent-light)" : "var(--color-brand-danger-light)",
                      }}
                    >
                      {isIncome ? "+" : "-"} {user?.currency || "INR"} {Number(tx.amount).toLocaleString()}
                    </td>
                  </tr>
                )
              })}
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
    </div>
  )
}
