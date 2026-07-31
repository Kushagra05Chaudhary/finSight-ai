/**
 * FinSight AI — Main Financial Dashboard Page (Phase 5)
 */

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, Link } from "react-router-dom"
import {
  Wallet,
  TrendingUp,
  CreditCard,
  PiggyBank,
  Plus,
  ArrowRight,
  ListFilter,
  RefreshCw,
  Target,
  AlertTriangle,
  Bot,
  Receipt,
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
import { formatINR } from "../utils/currency"
import { aiService } from "../services/aiService"
import { receiptService } from "../services/receiptService"
import "./DashboardPage.css"

// ── Budget Widget ───────────────────────────────────────────────
function BudgetOverviewWidget({ budgetSummary }) {
  const budgets = budgetSummary?.top_budgets || []
  const warningCount = budgetSummary?.warning_count || 0
  const exceededCount = budgetSummary?.exceeded_count || 0

  return (
    <div className="db-widget">
      <div className="db-widget__header">
        <div>
          <h3 className="db-widget__title">Budget Overview</h3>
          <p className="db-widget__sub">
            {warningCount > 0
              ? `${warningCount} budget${warningCount !== 1 ? 's' : ''} need attention`
              : "All budgets within limits"}
          </p>
        </div>
        <Link to="/budgets" className="btn btn-ghost btn-sm">
          Manage <ArrowRight size={14} />
        </Link>
      </div>

      {budgets.length === 0 ? (
        <div className="db-widget__empty">
          <Wallet size={28} style={{ opacity: 0.4 }} />
          <p>No budgets set for this month.</p>
          <Link to="/budgets" className="btn btn-ghost btn-sm">
            <Plus size={14} /> Set Budgets
          </Link>
        </div>
      ) : (
        <div className="db-budget-list">
          {budgets.map((b) => {
            const clr =
              b.status === "exceeded" ? "#ef4444"
              : b.status === "warning"  ? "#f59e0b"
              : "#10b981"
            const pct = Math.min(b.usage_percentage, 100)
            return (
              <div key={b.id} className="db-budget-row">
                <div className="db-budget-row__top">
                  <div
                    className="db-budget-row__chip"
                    style={{ background: `${b.category_color}22`, color: b.category_color }}
                  >
                    {b.category_name}
                  </div>
                  <span className="db-budget-row__pct" style={{ color: clr }}>
                    {b.usage_percentage}%
                  </span>
                  {b.is_warning && (
                    <AlertTriangle size={14} style={{ color: clr }} />
                  )}
                </div>
                <div className="db-budget-progress">
                  <div
                    className="db-budget-progress__fill"
                    style={{ width: `${pct}%`, background: clr }}
                  />
                </div>
                <div className="db-budget-row__amounts">
                  <span>{formatINR(b.spent_amount)} spent</span>
                  <span>{formatINR(b.remaining_amount)} left</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {(warningCount > 0 || exceededCount > 0) && (
        <div className="db-widget__alert">
          <AlertTriangle size={14} />
          {exceededCount > 0
            ? `${exceededCount} budget${exceededCount !== 1 ? 's' : ''} exceeded!`
            : `${warningCount} budget${warningCount !== 1 ? 's' : ''} above 80%.`}
        </div>
      )}
    </div>
  )
}

// ── Savings Goals Widget ────────────────────────────────────────
const ICON_EMOJI = {
  'piggy-bank': '🐷', home: '🏠', car: '🚗', plane: '✈️',
  graduation: '🎓', heart: '❤️', star: '⭐',
}

function GoalsWidget({ goalSummary }) {
  const goals = goalSummary?.active_goals || []
  const totalGoals = goalSummary?.total_goals || 0
  const completedGoals = goalSummary?.completed_goals || 0

  return (
    <div className="db-widget">
      <div className="db-widget__header">
        <div>
          <h3 className="db-widget__title">Savings Goals</h3>
          <p className="db-widget__sub">
            {completedGoals > 0
              ? `${completedGoals} of ${totalGoals} goals completed`
              : `${totalGoals} active goal${totalGoals !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Link to="/goals" className="btn btn-ghost btn-sm">
          View All <ArrowRight size={14} />
        </Link>
      </div>

      {goals.length === 0 ? (
        <div className="db-widget__empty">
          <Target size={28} style={{ opacity: 0.4 }} />
          <p>No active savings goals.</p>
          <Link to="/goals" className="btn btn-ghost btn-sm">
            <Plus size={14} /> Create Goal
          </Link>
        </div>
      ) : (
        <div className="db-goals-list">
          {goals.map((g) => {
            const pct = Math.min(g.completion_percentage, 100)
            const emoji = ICON_EMOJI[g.icon] || '⭐'
            return (
              <div key={g.id} className="db-goal-row">
                <div className="db-goal-row__icon" style={{ background: `${g.color}22` }}>
                  {emoji}
                </div>
                <div className="db-goal-row__body">
                  <div className="db-goal-row__top">
                    <span className="db-goal-row__title">{g.title}</span>
                    <span className="db-goal-row__pct" style={{ color: g.color }}>{pct}%</span>
                  </div>
                  <div className="db-budget-progress">
                    <div
                      className="db-budget-progress__fill"
                      style={{ width: `${pct}%`, background: g.color }}
                    />
                  </div>
                  <div className="db-goal-row__meta">
                    <span>{formatINR(g.current_amount)} / {formatINR(g.target_amount)}</span>
                    <span>{g.days_remaining} days left</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── Investment Widget ───────────────────────────────────────────
function InvestmentOverviewWidget({ investmentSummary, allocationPreview }) {
  const navigate = useNavigate()
  const totalVal = investmentSummary?.total_current_value || 0
  const totalInv = investmentSummary?.total_invested_amount || 0
  const pl = investmentSummary?.total_profit_loss || 0
  const retPct = investmentSummary?.total_return_percentage || 0

  return (
    <div className="db-widget">
      <div className="db-widget__header">
        <div>
          <h3 className="db-widget__title">Investment Portfolio</h3>
          <p className="db-widget__sub">
            Valuation: {formatINR(totalVal)} ({retPct >= 0 ? '+' : ''}{retPct}%)
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/investments')}>
          Manage <ArrowRight size={14} />
        </button>
      </div>

      {investmentSummary?.total_investments === 0 ? (
        <div className="db-widget__empty">
          <TrendingUp size={28} style={{ opacity: 0.4 }} />
          <p>No investments tracked yet.</p>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/investments')}>
            <Plus size={14} /> Add Investment
          </button>
        </div>
      ) : (
        <div className="db-inv-overview">
          <div className="db-inv-stats">
            <div>
              <span className="db-inv-stat-label">Invested</span>
              <span className="db-inv-stat-val">{formatINR(totalInv)}</span>
            </div>
            <div>
              <span className="db-inv-stat-label">Profit / Loss</span>
              <span className={`db-inv-stat-val ${pl >= 0 ? 'db-inv-pos' : 'db-inv-neg'}`}>
                {pl >= 0 ? '+' : ''}{formatINR(pl)}
              </span>
            </div>
          </div>
          {allocationPreview?.length > 0 && (
            <div className="db-inv-alloc-list">
              {allocationPreview.slice(0, 3).map((item) => (
                <div key={item.asset_type} className="db-inv-alloc-item">
                  <span>{item.asset_type_label}</span>
                  <strong>{formatINR(item.current_value)} ({item.allocation_percentage}%)</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Net Worth Widget ───────────────────────────────────────────
function NetWorthWidget({ netWorthAmount, netWorthSummary }) {
  const navigate = useNavigate()
  return (
    <div className="db-widget">
      <div className="db-widget__header">
        <div>
          <h3 className="db-widget__title">Net Worth</h3>
          <p className="db-widget__sub">Assets minus liabilities</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/net-worth')}>
          Breakdown <ArrowRight size={14} />
        </button>
      </div>
      <div style={{ padding: '0.25rem 0' }}>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: (netWorthAmount || 0) >= 0 ? '#10b981' : '#ef4444' }}>
          {formatINR(netWorthAmount || 0)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.75rem', fontSize: '0.82rem' }}>
          <div>
            <span style={{ color: 'var(--color-text-muted)', display: 'block' }}>Cash + Savings</span>
            <strong>{formatINR((netWorthSummary?.cash_balance || 0) + (netWorthSummary?.savings_goals_balance || 0))}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--color-text-muted)', display: 'block' }}>Investments</span>
            <strong>{formatINR(netWorthSummary?.investment_value || 0)}</strong>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main Dashboard ──────────────────────────────────────────────
export default function DashboardPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const user = useSelector((state) => state.auth.user)
  const { summary, loadingSummary, error } = useSelector((state) => state.reports)

  const [period, setPeriod] = useState("this_month")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [insights, setInsights] = useState(null)
  const [recentReceipts, setRecentReceipts] = useState([])
  const [loadingSideWidgets, setLoadingSideWidgets] = useState(false)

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

  useEffect(() => {
    const loadSideWidgets = async () => {
      setLoadingSideWidgets(true)
      try {
        const [insightsRes, receiptsRes] = await Promise.all([
          aiService.getInsights(),
          receiptService.getReceipts(),
        ])
        setInsights(insightsRes.data)
        setRecentReceipts((receiptsRes.data || []).slice(0, 3))
      } catch {
        setInsights(null)
        setRecentReceipts([])
      } finally {
        setLoadingSideWidgets(false)
      }
    }

    loadSideWidgets()
  }, [])

  const currency = user?.currency || "INR"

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
          <button type="button" className="btn btn-ghost btn-icon" onClick={loadData} title="Refresh Dashboard">
            <RefreshCw size={16} className={loadingSummary ? "spin" : ""} />
          </button>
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
        <SkeletonLoader count={5} height={120} />
      ) : (
        <div className="stat-cards-grid">
          <StatCard
            title="Net Worth"
            amount={summary?.net_worth_amount || 0}
            currency={currency}
            icon={TrendingUp}
            color="accent"
            subtitle="Total net worth"
          />
          <StatCard
            title="Current Balance"
            amount={summary?.current_balance || 0}
            currency={currency}
            icon={Wallet}
            color="info"
            subtitle="All-time net cash"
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
            color={summary?.savings >= 0 ? "accent" : "danger"}
            subtitle={`Rate: ${summary?.savings_rate || 0}%`}
          />
        </div>
      )}

      {/* Main Charts Row */}
      <div className="dashboard-charts-grid">
        {/* Cash Flow Timeseries */}
        <ChartCard title="Daily Cash Flow" subtitle="Income vs Expense per day">
          {summary?.daily_cash_flow?.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary.daily_cash_flow}>
                <defs>
                  <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={11} />
                <Tooltip formatter={formatCurrencyTooltip} contentStyle={{ background: "#1f2937", border: "1px solid #374151" }} />
                <Legend />
                <Area type="monotone" dataKey="income"  name="Income"  stroke="#10b981" fillOpacity={1} fill="url(#incGrad)" />
                <Area type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" fillOpacity={1} fill="url(#expGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChartState />
          )}
        </ChartCard>

        {/* Expense Category Breakdown */}
        <ChartCard title="Expense Categories" subtitle="By percentage of period total">
          {summary?.expense_category_breakdown?.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.expense_category_breakdown}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%" cy="50%"
                  innerRadius={50} outerRadius={80}
                  paddingAngle={3}
                >
                  {summary.expense_category_breakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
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
                <Bar dataKey="income"  name="Income"  fill="#10b981" radius={[4,4,0,0]} />
                <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4,4,0,0]} />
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
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate("/transactions")}>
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

      {/* Phase 5 & 7 Widgets Grid */}
      <div className="dashboard-phase5-grid">
        <InvestmentOverviewWidget
          investmentSummary={summary?.investment_summary}
          allocationPreview={summary?.investment_allocation_preview}
        />
        <NetWorthWidget
          netWorthAmount={summary?.net_worth_amount}
          netWorthSummary={summary?.net_worth_summary}
        />
        <BudgetOverviewWidget budgetSummary={summary?.budget_summary} />
        <GoalsWidget goalSummary={summary?.goal_summary} />
      </div>

      {/* Phase 8 — AI + Receipts Widgets */}
      <div className="dashboard-phase8-grid">
        <div className="db-widget">
          <div className="db-widget__header">
            <div>
              <h3 className="db-widget__title">AI Insight Snapshot</h3>
              <p className="db-widget__sub">Deterministic highlights from your latest data</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/ai-advisor')}>
              Open Advisor <ArrowRight size={14} />
            </button>
          </div>

          {loadingSideWidgets ? (
            <p className="db-widget__sub">Loading AI insights...</p>
          ) : insights ? (
            <div className="db-ai-points">
              <div className="db-ai-point">
                <Bot size={14} />
                <span>
                  Top spend: <strong>{insights.highest_spending_category?.category || "N/A"}</strong>
                </span>
              </div>
              <div className="db-ai-point">
                <AlertTriangle size={14} />
                <span>
                  Budget warnings: <strong>{insights.budget_warnings?.length || 0}</strong>
                </span>
              </div>
              <div className="db-ai-point">
                <Wallet size={14} />
                <span>
                  Savings rate: <strong>{insights.savings_rate_observation?.savings_rate_percentage || 0}%</strong>
                </span>
              </div>
            </div>
          ) : (
            <p className="db-widget__sub">AI insight preview is unavailable right now.</p>
          )}
        </div>

        <div className="db-widget">
          <div className="db-widget__header">
            <div>
              <h3 className="db-widget__title">Receipt Scanner</h3>
              <p className="db-widget__sub">Quick upload and processing status</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/receipts')}>
              <Receipt size={14} /> Open Receipts
            </button>
          </div>

          {loadingSideWidgets ? (
            <p className="db-widget__sub">Loading receipt statuses...</p>
          ) : recentReceipts.length === 0 ? (
            <div className="db-widget__empty">
              <Receipt size={24} style={{ opacity: 0.5 }} />
              <p>No receipts uploaded yet.</p>
            </div>
          ) : (
            <div className="db-budget-list">
              {recentReceipts.map((receipt) => (
                <div key={receipt.id} className="db-receipt-row">
                  <div className="db-budget-row__top">
                    <span className="db-budget-row__chip">{receipt.merchant_name || receipt.original_filename}</span>
                    <span className="db-budget-row__pct">{receipt.processing_status}</span>
                  </div>
                  <div className="db-budget-row__amounts">
                    <span>{receipt.transaction_date || "No date"}</span>
                    <span>{receipt.total_amount ? formatINR(receipt.total_amount) : "No amount"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="recent-tx-card">
        <div className="recent-tx-card__header"><div><h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.05rem", fontWeight: 700 }}>Upcoming bills</h3><p style={{ fontSize: "0.82rem", color: "var(--color-text-muted)" }}>Your next scheduled payments</p></div><button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/bills')}>Manage bills <ArrowRight size={14}/></button></div>
        {summary?.upcoming_bills?.length ? <div className="recent-tx-list">{summary.upcoming_bills.map((bill) => <div key={bill.id} className="recent-tx-item"><div className="recent-tx-item__pill">{bill.category_name}</div><div className="recent-tx-item__details"><span className="recent-tx-item__title">{bill.title}</span><span className="recent-tx-item__date">Due {bill.due_date}</span></div><span className="recent-tx-item__amount recent-tx-item__amount--expense">{currency} {Number(bill.amount).toLocaleString()}</span></div>)}</div> : <p style={{ color: "var(--color-text-muted)", padding: "var(--space-4) 0" }}>No upcoming bills.</p>}
      </div>
    </div>
  )
}
