/**
 * FinSight AI — Reports & Financial Analytics Page
 */

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { BarChart3, PieChart as PieIcon, RefreshCw, Layers } from "lucide-react"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts"

import { fetchReportsData } from "../store/reportSlice"
import DatePeriodSelector from "../components/ui/DatePeriodSelector"
import ChartCard from "../components/ui/ChartCard"
import EmptyChartState from "../components/ui/EmptyChartState"
import ExportReportButtons from "../components/ui/ExportReportButtons"
import "./ReportsPage.css"

export default function ReportsPage() {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const { expenseBreakdown, trend, categoryComparison, loadingAnalytics, error } = useSelector((state) => state.reports)

  const [period, setPeriod] = useState("this_month")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const queryParams = {
    period,
    start_date: period === "custom" ? startDate : undefined,
    end_date: period === "custom" ? endDate : undefined,
  }

  const loadData = () => {
    dispatch(fetchReportsData(queryParams))
  }

  useEffect(() => {
    loadData()
  }, [dispatch, period, startDate, endDate])

  const currency = user?.currency || "INR"
  const formatCurrencyTooltip = (value) => [`${currency} ${Number(value).toLocaleString()}`, ""]

  return (
    <div className="reports-page">
      {/* Header */}
      <div className="page-header">
        <div className="page-header__icon" style={{ background: "hsla(217, 91%, 60%, 0.12)", color: "#60a5fa" }}>
          <BarChart3 size={22} />
        </div>
        <div>
          <h1 className="page-header__title">Financial Analytics & Reports</h1>
          <p className="page-header__sub">Deep-dive into income trends, spending breakdowns, and exports</p>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <ExportReportButtons params={queryParams} />
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="filter-bar">
        <DatePeriodSelector
          period={period}
          setPeriod={setPeriod}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
        />
        <button type="button" className="btn btn-ghost btn-sm" onClick={loadData}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-error">
          <span>⚠️ {error.message || "Failed to load report analytics."}</span>
        </div>
      )}

      {/* Loading state */}
      {loadingAnalytics && (
        <div style={{ textAlign: "center", padding: "var(--space-12)" }}>
          <div className="spinner spinner--brand" style={{ margin: "0 auto 12px" }} />
          <p style={{ color: "var(--color-text-muted)" }}>Processing report analytics…</p>
        </div>
      )}

      {!loadingAnalytics && (
        <>
          {/* Main Visualizations Grid */}
          <div className="reports-grid">
            {/* Income vs Expense Monthly Trend */}
            <ChartCard title="Income vs Expenses Trend" subtitle="Monthly historical comparison">
              {trend?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} />
                    <YAxis stroke="#9ca3af" fontSize={11} />
                    <Tooltip formatter={formatCurrencyTooltip} contentStyle={{ background: "#1f2937", border: "1px solid #374151" }} />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChartState />
              )}
            </ChartCard>

            {/* Expense Breakdown Pie */}
            <ChartCard title="Expense Category Breakdown" subtitle="Distribution across categories">
              {expenseBreakdown?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={50}
                      paddingAngle={3}
                    >
                      {expenseBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || "#6b7280"} />
                      ))}
                    </Pie>
                    <Tooltip formatter={formatCurrencyTooltip} contentStyle={{ background: "#1f2937", border: "1px solid #374151" }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChartState />
              )}
            </ChartCard>
          </div>

          {/* Category Comparison Section */}
          <div className="reports-section">
            <div className="reports-section__header">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Layers size={18} color="var(--color-brand-primary-light)" />
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", fontWeight: 700 }}>Category Performance Comparison</h3>
              </div>
            </div>

            <div className="reports-grid">
              {/* Category Comparison Bar Chart */}
              <ChartCard title="Category Comparison Chart" subtitle="Income and Expense totals per category">
                {categoryComparison?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryComparison} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis type="number" stroke="#9ca3af" fontSize={11} />
                      <YAxis dataKey="category" type="category" stroke="#9ca3af" fontSize={11} width={100} />
                      <Tooltip formatter={formatCurrencyTooltip} contentStyle={{ background: "#1f2937", border: "1px solid #374151" }} />
                      <Legend />
                      <Bar dataKey="income" name="Income" fill="#10b981" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyChartState />
                )}
              </ChartCard>

              {/* Data Table */}
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Income</th>
                      <th>Expense</th>
                      <th>Net Impact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoryComparison?.length > 0 ? (
                      categoryComparison.map((cat, idx) => {
                        const net = cat.income - cat.expense
                        const isNetPos = net >= 0
                        return (
                          <tr key={idx}>
                            <td>
                              <span className="table-pill" style={{ backgroundColor: `${cat.color}22`, color: cat.color }}>
                                {cat.category}
                              </span>
                            </td>
                            <td style={{ color: "var(--color-brand-accent-light)", fontWeight: 600 }}>
                              + {currency} {cat.income.toLocaleString()}
                            </td>
                            <td style={{ color: "var(--color-brand-danger-light)", fontWeight: 600 }}>
                              - {currency} {cat.expense.toLocaleString()}
                            </td>
                            <td style={{ fontWeight: 700, color: isNetPos ? "var(--color-brand-accent-light)" : "var(--color-brand-danger-light)" }}>
                              {isNetPos ? "+" : ""} {currency} {net.toLocaleString()}
                            </td>
                          </tr>
                        )
                      })
                    ) : (
                      <tr>
                        <td colSpan="4" style={{ textAlign: "center", color: "var(--color-text-muted)" }}>
                          No category data recorded for this period.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
