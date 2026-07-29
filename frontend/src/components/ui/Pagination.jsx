/**
 * FinSight AI — Reusable Pagination Component
 */

import { ChevronLeft, ChevronRight } from "lucide-react"

export default function Pagination({ currentPage, totalPages, totalCount, onPageChange }) {
  if (totalPages <= 1) return null

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "var(--space-6)", flexWrap: "wrap", gap: "var(--space-3)" }}>
      <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
        Total <strong>{totalCount}</strong> items · Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft size={16} />
          Previous
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
