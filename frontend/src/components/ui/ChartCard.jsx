/**
 * FinSight AI — ChartCard Component
 * Reusable card wrapper for charts with titles and actions.
 */

export default function ChartCard({ title, subtitle, children, action }) {
  return (
    <div style={{ background: "var(--color-bg-surface)", border: "1px solid var(--color-border-subtle)", borderRadius: "var(--radius-lg)", padding: "var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.05rem", fontWeight: 700, color: "var(--color-text-primary)" }}>{title}</h3>
          {subtitle && <p style={{ fontSize: "0.82rem", color: "var(--color-text-muted)", marginTop: "2px" }}>{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div style={{ width: "100%", height: 300, minHeight: 280, position: "relative" }}>
        {children}
      </div>
    </div>
  )
}
