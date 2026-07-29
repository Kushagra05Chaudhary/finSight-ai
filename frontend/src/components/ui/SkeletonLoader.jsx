/**
 * FinSight AI — SkeletonLoader Component
 */

export default function SkeletonLoader({ height = 120, count = 1 }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${count}, 1fr)`, gap: "var(--space-4)", width: "100%" }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            height,
            background: "var(--color-bg-surface)",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--color-border-subtle)",
            opacity: 0.6,
            animation: "pulse 1.5s infinite ease-in-out",
          }}
        />
      ))}
    </div>
  )
}
