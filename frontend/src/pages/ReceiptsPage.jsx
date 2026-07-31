/**
 * FinSight AI — Receipts Scanner Page
 */

import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { Upload, ScanLine, CheckCircle2, RefreshCw, Trash2, ReceiptText, AlertCircle } from "lucide-react"

import { fetchCategories } from "../store/categorySlice"
import {
  clearReceiptConfirmation,
  clearReceiptError,
  confirmReceipt,
  deleteReceipt,
  extractReceiptDetails,
  fetchReceipts,
  updateReceiptDraft,
  uploadReceipt,
} from "../store/receiptSlice"
import "./ReceiptsPage.css"

const MAX_FILE_MB = 8
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"]

function statusClass(status) {
  if (status === "confirmed") return "status-chip status-chip--ok"
  if (status === "failed") return "status-chip status-chip--err"
  if (status === "processing") return "status-chip status-chip--warn"
  if (status === "extracted") return "status-chip status-chip--info"
  return "status-chip"
}

export default function ReceiptsPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const {
    items,
    loading,
    uploading,
    extractingId,
    confirmingId,
    deletingId,
    lastConfirmation,
    error,
  } = useSelector((state) => state.receipts)
  const { items: categories } = useSelector((state) => state.categories)

  const [dragging, setDragging] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [draft, setDraft] = useState(null)
  const [toast, setToast] = useState("")

  useEffect(() => {
    dispatch(fetchReceipts())
    dispatch(fetchCategories({ type: "expense" }))
  }, [dispatch])

  useEffect(() => {
    if (lastConfirmation?.message) {
      setToast(lastConfirmation.message)
      const t = setTimeout(() => {
        setToast("")
        dispatch(clearReceiptConfirmation())
      }, 3500)
      return () => clearTimeout(t)
    }
    return undefined
  }, [dispatch, lastConfirmation])

  const selectedReceipt = useMemo(
    () => items.find((r) => r.id === selectedId) || items[0] || null,
    [items, selectedId],
  )

  useEffect(() => {
    if (!selectedReceipt) {
      setDraft(null)
      return
    }

    setSelectedId(selectedReceipt.id)
    setDraft({
      merchant_name: selectedReceipt.merchant_name || "",
      transaction_date: selectedReceipt.transaction_date || "",
      total_amount: selectedReceipt.total_amount || "",
      tax_amount: selectedReceipt.tax_amount || "",
      category: selectedReceipt.suggested_category || "",
      extracted_items: JSON.stringify(selectedReceipt.extracted_items || [], null, 2),
      notes: "",
      payment_method: "cash",
    })
  }, [selectedReceipt?.id])

  const handleUploadFile = async (file) => {
    if (!file) return
    if (!ALLOWED_TYPES.includes(file.type)) {
      setToast("Only PNG, JPEG, WEBP, and PDF files are allowed.")
      return
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setToast(`File too large. Maximum size is ${MAX_FILE_MB}MB.`)
      return
    }

    const res = await dispatch(uploadReceipt(file))
    if (!res.error) {
      dispatch(fetchReceipts())
    }
  }

  const parseItemsJson = () => {
    try {
      const parsed = JSON.parse(draft?.extracted_items || "[]")
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  const saveDraft = async () => {
    if (!selectedReceipt || !draft) return
    await dispatch(updateReceiptDraft({
      id: selectedReceipt.id,
      payload: {
        merchant_name: draft.merchant_name,
        transaction_date: draft.transaction_date || null,
        total_amount: draft.total_amount || null,
        tax_amount: draft.tax_amount || null,
        suggested_category: draft.category || null,
        extracted_items: parseItemsJson(),
      },
    }))
  }

  const handleConfirm = async () => {
    if (!selectedReceipt || !draft) return
    if (!draft.total_amount || !draft.transaction_date || !draft.category) {
      setToast("Amount, date, and category are required before confirmation.")
      return
    }

    const res = await dispatch(confirmReceipt({
      id: selectedReceipt.id,
      payload: {
        title: draft.merchant_name || "Receipt Expense",
        amount: draft.total_amount,
        category: Number(draft.category),
        date: draft.transaction_date,
        payment_method: draft.payment_method || "cash",
        tax_amount: draft.tax_amount || "0.00",
        merchant_name: draft.merchant_name,
        extracted_items: parseItemsJson(),
        notes: draft.notes || "Confirmed from receipt review",
      },
    }))

    if (!res.error) {
      dispatch(fetchReceipts())
      const expenseId = res.payload?.expense_id
      if (expenseId) {
        navigate(`/expenses`)
      }
    }
  }

  return (
    <div className="receipts-page">
      {toast && (
        <div className="alert alert-success toast-banner">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      <div className="page-header">
        <div className="page-header__icon receipts-header__icon">
          <ReceiptText size={22} />
        </div>
        <div>
          <h1 className="page-header__title">Receipt Scanner</h1>
          <p className="page-header__sub">Upload receipts, extract details, review, and confirm as expenses.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error.error || error.message || "Something went wrong."}</span>
          <button type="button" className="btn btn-ghost btn-sm" style={{ marginLeft: "auto" }} onClick={() => dispatch(clearReceiptError())}>
            Dismiss
          </button>
        </div>
      )}

      <div
        className={`receipt-upload ${dragging ? "receipt-upload--drag" : ""}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          const file = e.dataTransfer.files?.[0]
          handleUploadFile(file)
        }}
      >
        <Upload size={22} />
        <div>
          <p className="receipt-upload__title">Drop a receipt here or choose a file</p>
          <p className="receipt-upload__hint">Allowed: PNG, JPEG, WEBP, PDF | Max {MAX_FILE_MB}MB</p>
        </div>
        <label className="btn btn-primary receipt-upload__btn">
          {uploading ? "Uploading..." : "Choose File"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            hidden
            onChange={(e) => handleUploadFile(e.target.files?.[0])}
          />
        </label>
      </div>

      <div className="receipts-layout">
        <aside className="receipt-list-panel">
          <div className="receipt-list-panel__head">
            <h3>Receipts</h3>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => dispatch(fetchReceipts())}>
              <RefreshCw size={14} />
            </button>
          </div>

          {loading && items.length === 0 ? (
            <p className="receipt-muted">Loading receipts...</p>
          ) : items.length === 0 ? (
            <p className="receipt-muted">No receipts yet. Upload one to start.</p>
          ) : (
            <div className="receipt-list">
              {items.map((receipt) => (
                <button
                  key={receipt.id}
                  type="button"
                  className={`receipt-list-item ${selectedReceipt?.id === receipt.id ? "receipt-list-item--active" : ""}`}
                  onClick={() => setSelectedId(receipt.id)}
                >
                  <div className="receipt-list-item__top">
                    <strong>{receipt.merchant_name || receipt.original_filename}</strong>
                    <span className={statusClass(receipt.processing_status)}>{receipt.processing_status}</span>
                  </div>
                  <div className="receipt-list-item__meta">
                    <span>{receipt.transaction_date || "No date"}</span>
                    <span>{receipt.total_amount ? `₹${Number(receipt.total_amount).toLocaleString("en-IN")}` : "No amount"}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>

        <section className="receipt-detail-panel">
          {!selectedReceipt || !draft ? (
            <p className="receipt-muted">Select a receipt to review details.</p>
          ) : (
            <>
              <div className="receipt-detail-panel__head">
                <h3>Receipt Review</h3>
                <div className="receipt-detail-panel__actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={extractingId === selectedReceipt.id || selectedReceipt.processing_status === "confirmed"}
                    onClick={() => dispatch(extractReceiptDetails(selectedReceipt.id))}
                  >
                    <ScanLine size={14} />
                    <span>{extractingId === selectedReceipt.id ? "Extracting..." : "Extract Details"}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={deletingId === selectedReceipt.id}
                    onClick={async () => {
                      await dispatch(deleteReceipt(selectedReceipt.id))
                      dispatch(fetchReceipts())
                    }}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>

              <div className="receipt-form-grid">
                <label className="form-field">
                  <span className="form-label">Merchant Name</span>
                  <input
                    type="text"
                    className="form-input"
                    value={draft.merchant_name}
                    onChange={(e) => setDraft((d) => ({ ...d, merchant_name: e.target.value }))}
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Transaction Date</span>
                  <input
                    type="date"
                    className="form-input"
                    value={draft.transaction_date}
                    onChange={(e) => setDraft((d) => ({ ...d, transaction_date: e.target.value }))}
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Total Amount</span>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={draft.total_amount}
                    onChange={(e) => setDraft((d) => ({ ...d, total_amount: e.target.value }))}
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Tax / GST</span>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={draft.tax_amount}
                    onChange={(e) => setDraft((d) => ({ ...d, tax_amount: e.target.value }))}
                  />
                </label>

                <label className="form-field">
                  <span className="form-label">Category</span>
                  <select
                    className="form-input form-select"
                    value={draft.category}
                    onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                  >
                    <option value="">Select category</option>
                    {categories.filter((c) => c.type === "expense").map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </label>

                <label className="form-field">
                  <span className="form-label">Payment Method</span>
                  <select
                    className="form-input form-select"
                    value={draft.payment_method}
                    onChange={(e) => setDraft((d) => ({ ...d, payment_method: e.target.value }))}
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="UPI">UPI</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="wallet">Wallet</option>
                    <option value="other">Other</option>
                  </select>
                </label>

                <label className="form-field receipt-form-grid__full">
                  <span className="form-label">Extracted Items (JSON Array)</span>
                  <textarea
                    className="form-input"
                    rows={6}
                    value={draft.extracted_items}
                    onChange={(e) => setDraft((d) => ({ ...d, extracted_items: e.target.value }))}
                  />
                </label>
              </div>

              <div className="receipt-detail-panel__footer">
                <button type="button" className="btn btn-ghost" onClick={saveDraft}>
                  Save Draft
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={confirmingId === selectedReceipt.id || selectedReceipt.processing_status === "confirmed"}
                  onClick={handleConfirm}
                >
                  {confirmingId === selectedReceipt.id ? "Confirming..." : "Confirm Receipt"}
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
