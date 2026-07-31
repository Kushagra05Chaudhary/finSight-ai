/**
 * FinSight AI — Net Worth Overview Page (Phase 7)
 * Route: /net-worth
 */

import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Wallet,
  PiggyBank,
  Landmark,
  AlertTriangle,
  HelpCircle,
  BarChart2,
  TrendingUp,
  ShieldCheck,
  CheckCircle,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import { fetchNetWorth } from '../store/investmentSlice'
import ChartCard from '../components/ui/ChartCard'
import EmptyChartState from '../components/ui/EmptyChartState'
import SkeletonLoader from '../components/ui/SkeletonLoader'
import { formatINR } from '../utils/currency'
import './NetWorthPage.css'

export default function NetWorthPage() {
  const dispatch = useDispatch()
  const { netWorth, loading } = useSelector((state) => state.investments)

  useEffect(() => {
    dispatch(fetchNetWorth())
  }, [dispatch])

  const chartData = useMemo(() => {
    if (!netWorth) return []
    return [
      { name: 'Cash Balance', value: netWorth.cash_balance || 0, color: '#3b82f6' },
      { name: 'Savings Goals', value: netWorth.savings_goals_balance || 0, color: '#10b981' },
      { name: 'Investments', value: netWorth.investment_value || 0, color: '#8b5cf6' },
      { name: 'Liabilities', value: netWorth.liabilities || 0, color: '#ef4444' },
    ]
  }, [netWorth])

  const totalAssets = (netWorth?.cash_balance || 0) + (netWorth?.savings_goals_balance || 0) + (netWorth?.investment_value || 0)
  const isNetWorthPositive = (netWorth?.net_worth || 0) >= 0
  const hasData = totalAssets > 0 || (netWorth?.liabilities || 0) > 0

  if (loading && !netWorth) {
    return (
      <div className="nw-page">
        <SkeletonLoader count={4} height={100} />
      </div>
    )
  }

  return (
    <div className="nw-page">
      {/* Header */}
      <div className="nw-header">
        <h1 className="nw-header__title">Net Worth Analysis</h1>
        <p className="nw-header__sub">Real-time breakdown of your total assets, liquid cash, savings, and liabilities.</p>
      </div>

      {/* Hero Summary Card */}
      <div className="nw-hero">
        <div className="nw-hero__bg-accent" />
        <div className="nw-hero__label">Total Net Worth</div>
        <div className={`nw-hero__val ${isNetWorthPositive ? '' : 'nw-hero__val--neg'}`}>
          {formatINR(netWorth?.net_worth || 0)}
        </div>
        <p className="nw-hero__desc">
          Your total net worth represents your financial health: total liquid cash + active savings goals + total investments minus active liabilities.
        </p>
      </div>

      {/* Breakdown Cards Grid */}
      <div className="nw-grid-stats">
        <div className="nw-card-breakdown">
          <div className="nw-card-breakdown__header">
            <span className="nw-card-breakdown__title">Cash Balance</span>
            <div className="nw-card-breakdown__icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa' }}>
              <Wallet size={18} />
            </div>
          </div>
          <div className="nw-card-breakdown__val">{formatINR(netWorth?.cash_balance || 0)}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Total Income − Total Expenses</span>
        </div>

        <div className="nw-card-breakdown">
          <div className="nw-card-breakdown__header">
            <span className="nw-card-breakdown__title">Savings Goals</span>
            <div className="nw-card-breakdown__icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
              <PiggyBank size={18} />
            </div>
          </div>
          <div className="nw-card-breakdown__val">{formatINR(netWorth?.savings_goals_balance || 0)}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Accumulated in active goal targets</span>
        </div>

        <div className="nw-card-breakdown">
          <div className="nw-card-breakdown__header">
            <span className="nw-card-breakdown__title">Investments</span>
            <div className="nw-card-breakdown__icon" style={{ background: 'rgba(139, 92, 246, 0.15)', color: '#c084fc' }}>
              <Landmark size={18} />
            </div>
          </div>
          <div className="nw-card-breakdown__val">{formatINR(netWorth?.investment_value || 0)}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Current market valuation of portfolio</span>
        </div>

        <div className="nw-card-breakdown">
          <div className="nw-card-breakdown__header">
            <span className="nw-card-breakdown__title">Liabilities</span>
            <div className="nw-card-breakdown__icon" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171' }}>
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="nw-card-breakdown__val">{formatINR(netWorth?.liabilities || 0)}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Active unpaid recurring bills</span>
        </div>
      </div>

      {/* Chart and Guide Grid */}
      <div className="nw-section-grid">
        <ChartCard title="Net Worth Composition" subtitle="Comparison of components contributing to your net worth">
          {!hasData ? (
            <EmptyChartState icon={BarChart2} message="No financial data available yet to render composition chart." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={11} tickFormatter={(v) => formatINR(v, true)} />
                <Tooltip formatter={(val) => [formatINR(val), 'Amount']} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Calculation Formula Guide */}
        <div className="nw-guide-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <HelpCircle size={20} color="#60a5fa" />
            <h3 className="nw-guide-card__title">How Net Worth is Calculated</h3>
          </div>

          <div className="nw-formula-box">
            Net Worth = Cash Balance + Active Savings + Investments − Liabilities
          </div>

          <div className="nw-guide-item">
            <div className="nw-guide-bullet" style={{ background: '#3b82f6' }} />
            <div>
              <strong style={{ color: '#f9fafb' }}>Cash Balance:</strong> Cumulative difference of all recorded income transactions minus expenses.
            </div>
          </div>

          <div className="nw-guide-item">
            <div className="nw-guide-bullet" style={{ background: '#10b981' }} />
            <div>
              <strong style={{ color: '#f9fafb' }}>Savings Goals:</strong> Total current funds saved towards active goal milestones.
            </div>
          </div>

          <div className="nw-guide-item">
            <div className="nw-guide-bullet" style={{ background: '#8b5cf6' }} />
            <div>
              <strong style={{ color: '#f9fafb' }}>Investments:</strong> Total current market valuation across your stocks, mutual funds, gold, crypto, PPF, and NPS.
            </div>
          </div>

          <div className="nw-guide-item">
            <div className="nw-guide-bullet" style={{ background: '#ef4444' }} />
            <div>
              <strong style={{ color: '#f9fafb' }}>Liabilities:</strong> Scheduled obligations and active unpaid recurring bill commitments.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
