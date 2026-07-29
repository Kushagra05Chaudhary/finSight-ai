/**
 * FinSight AI — Confirmation Modal Component
 */

import { AlertTriangle, X } from "lucide-react"

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, loading = false }) {
  if (!isOpen) return null

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "var(--space-4)" }}>
      <div style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-lg)", width: "100%", maxWidth: "420px", padding: "var(--space-6)", boxShadow: "var(--shadow-lg)", animation: "fadeSlideUp 0.2s ease" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "var(--space-4)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "hsla(0, 76%, 55%, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-brand-danger-light)" }}>
              <AlertTriangle size={20} />
            </div>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", fontWeight: 700, color: "var(--color-text-primary)" }}>{title}</h3>
          </div>
          <button type="button" onClick={onCancel} style={{ background: "none", border: "none", color: "var(--color-text-muted)", cursor: "pointer" }}>
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)", marginBottom: "var(--space-6)", lineHeight: 1.5 }}>
          {message}
        </p>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)" }}>
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <div className="spinner" /> : "Delete"}
          </button>
        </div>
      </div>
    </div>
  )
}
