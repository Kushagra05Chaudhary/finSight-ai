/**
 * FinSight AI — EmptyChartState Component
 */

import { BarChart2 } from "lucide-react"

export default function EmptyChartState({ message = "No data available for the selected period." }) {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textTransform: "none", textAlign: "center", padding: "var(--space-6)" }}>
      <BarChart2 size={36} color="var(--color-text-muted)" style={{ opacity: 0.5, marginBottom: "8px" }} />
      <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>{message}</p>
    </div>
  )
}
