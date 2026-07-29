/**
 * FinSight AI — Main Financial Dashboard Page
 */

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import {
  Wallet,
  TrendingUp,
  CreditCard,
  PiggyBank,
  Plus,
  ArrowRight,
  ListFilter,
  RefreshCw,
} from "lucide-react"
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts"

import { fetchDashboardSummary } from "../store/reportSlice"
import StatCard from "../components/ui/StatCard"
import DatePeriodSelector from "../components/ui/DatePeriodSelector"
import ChartCard from "../components/ui/ChartCard"
import EmptyChartState from "../components/ui/EmptyChartState"
import SkeletonLoader from "../components/ui/SkeletonLoader"
import "./DashboardPage.css"

export default function DashboardPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const user = useSelector((state) => state.auth.user)
  const { summary, loadingSummary, error } = useSelector((state) => state.reports)

  const [period, setPeriod] = useState("this_month")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const loadData = () => {
    dispatch(fetchDashboardSummary({
      period,
      start_date: period === "custom" ? startDate : undefined,
      end_date: period === "custom" ? endDate : undefined,
    }))
  }

  useEffect(() => {
    loadData()
  }, [dispatch, period, startDate, endDate])

  const currency = user?.currency || "INR"

  // Chart tooltips formatter
  const formatCurrencyTooltip = (value) => [`${currency} ${Number(value).toLocaleString()}`, ""]

  return (
    <div className="dashboard-page">
      {/* Header Banner */}
      <div className="dash-hero">
        <div>
          <h1 className="dash-hero__title">
            Welcome back, <span className="text-gradient">{user?.full_name?.split(" ")[0] || "User"}</span> 👋
          </h1>
          <p className="dash-hero__sub">Here is your financial pulse and spending summary.</p>
        </div>

        <div className="dash-hero__actions">
          <DatePeriodSelector
            period={period}
            setPeriod={setPeriod}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
          />
          <button type="button" className="btn btn-primary" onClick={() => navigate("/expenses")}>
            <Plus size={18} />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="alert alert-error">
          <span>⚠️ {error.message || "Failed to load dashboard statistics."}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={loadData} style={{ marginLeft: "auto" }}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* Skeleton / Metric Cards */}
      {loadingSummary && !summary ? (
        <SkeletonLoader count={4} height={120} />
      ) : (
        <div className="stat-cards-grid">
          <StatCard
            title="Current Balance"
            amount={summary?.current_balance || 0}
            currency={currency}
            icon={Wallet}
            color="info"
            subtitle="All-time net balance"
          />
          <StatCard
            title="Period Income"
            amount={summary?.period_income || 0}
            currency={currency}
            changePct={summary?.income_change_pct}
            icon={TrendingUp}
            color="accent"
          />
          <StatCard
            title="Period Expenses"
            amount={summary?.period_expense || 0}
            currency={currency}
            changePct={summary?.expense_change_pct}
            icon={CreditCard}
            color="danger"
          />
          <StatCard
            title="Period Savings"
            amount={summary?.savings || 0}
            currency={currency}
            icon={PiggyBank}
            color="brand"
            subtitle={`Savings Rate: ${summary?.savings_rate || 0}%`}
          />
        </div>
      )}

      {/* Main Charts Row */}
      <div className="dashboard-charts-grid">
        {/* Cash Flow Timeseries */}
        <ChartCard title="Daily Cash Flow" subtitle="Income vs Expense over time">
          {summary?.daily_cash_flow?.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary.daily_cash_flow}>
                <defs>
                  <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={11} />
                <Tooltip formatter={formatCurrencyTooltip} contentStyle={{ background: "#1f2937", border: "1px solid #374151" }} />
                <Legend />
                <Area type="monotone" dataKey="income" name="Income" stroke="#10b981" fillOpacity={1} fill="url(#incGrad)" />
                <Area type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" fillOpacity={1} fill="url(#expGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChartState />
          )}
        </ChartCard>

        {/* Expense Category Breakdown */}
        <ChartCard title="Expense Breakdown" subtitle="Spending by category">
          {summary?.expense_category_breakdown?.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.expense_category_breakdown}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  innerRadius={55}
                  paddingAngle={3}
                >
                  {summary.expense_category_breakdown.map((entry, index) => (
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

      {/* Bottom Row: Monthly Trend & Recent Transactions */}
      <div className="dashboard-bottom-grid">
        {/* Monthly Bar Trend */}
        <ChartCard title="Income vs Expenses Trend" subtitle="Monthly aggregated totals">
          {summary?.monthly_trend?.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.monthly_trend}>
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

        {/* Recent Transactions Feed */}
        <div className="recent-tx-card">
          <div className="recent-tx-card__header">
            <div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.05rem", fontWeight: 700 }}>Recent Transactions</h3>
              <p style={{ fontSize: "0.82rem", color: "var(--color-text-muted)" }}>Last 5 entries</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate("/transactions")}
            >
              View All <ArrowRight size={14} />
            </button>
          </div>

          {summary?.recent_transactions?.length > 0 ? (
            <div className="recent-tx-list">
              {summary.recent_transactions.map((tx) => {
                const isIncome = tx.transaction_type === "income"
                return (
                  <div key={tx.id} className="recent-tx-item">
                    <div
                      className="recent-tx-item__pill"
                      style={{ backgroundColor: `${tx.category_color}22`, color: tx.category_color }}
                    >
                      {tx.category_name}
                    </div>
                    <div className="recent-tx-item__details">
                      <span className="recent-tx-item__title">{tx.title}</span>
                      <span className="recent-tx-item__date">{tx.date}</span>
                    </div>
                    <span className={`recent-tx-item__amount ${isIncome ? "recent-tx-item__amount--income" : "recent-tx-item__amount--expense"}`}>
                      {isIncome ? "+" : "-"} {currency} {Number(tx.amount).toLocaleString()}
                    </span>
                  </div>
                )
              })}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "var(--space-8)", color: "var(--color-text-muted)" }}>
              <ListFilter size={32} style={{ opacity: 0.5, marginBottom: "8px" }} />
              <p style={{ fontSize: "0.88rem" }}>No transactions logged yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
