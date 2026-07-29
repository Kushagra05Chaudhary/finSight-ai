/**
 * FinSight AI — DatePeriodSelector Component
 */

import { Calendar } from "lucide-react"

export default function DatePeriodSelector({ period, setPeriod, startDate, setStartDate, endDate, setEndDate }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "6px", background: "var(--color-bg-surface)", border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-md)", padding: "4px 10px" }}>
        <Calendar size={15} color="var(--color-text-muted)" />
        <select
          className="form-input"
          style={{ border: "none", background: "transparent", fontSize: "0.85rem", padding: 0, cursor: "pointer" }}
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="this_month">This Month</option>
          <option value="last_month">Last Month</option>
          <option value="last_7_days">Last 7 Days</option>
          <option value="last_30_days">Last 30 Days</option>
          <option value="this_year">This Year</option>
          <option value="custom">Custom Range</option>
        </select>
      </div>

      {period === "custom" && (
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <input
            type="date"
            className="form-input"
            style={{ fontSize: "0.85rem", padding: "0.4rem 0.6rem" }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            title="Start Date"
          />
          <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>to</span>
          <input
            type="date"
            className="form-input"
            style={{ fontSize: "0.85rem", padding: "0.4rem 0.6rem" }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            title="End Date"
          />
        </div>
      )}
    </div>
  )
}
