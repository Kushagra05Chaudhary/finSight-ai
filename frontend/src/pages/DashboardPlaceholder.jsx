/**
 * FinSight AI — Dashboard Placeholder
 * Shown after login until the real dashboard is built in Phase 3.
 */

import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  BarChart3,
  Wallet,
  Target,
  TrendingUp,
  Bell,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { selectUser } from '../store/authSlice'
import './DashboardPlaceholder.css'

const COMING_SOON = [
  { icon: BarChart3,  label: 'Analytics',    desc: 'Spending breakdowns & trends'       },
  { icon: Wallet,     label: 'Budgets',       desc: 'Smart budgets that adapt to you'    },
  { icon: Target,     label: 'Goals',         desc: 'Save toward what matters most'      },
  { icon: TrendingUp, label: 'Investments',   desc: 'Track your portfolio in real time'  },
  { icon: Bell,       label: 'Bill Alerts',   desc: 'Never miss a payment again'         },
  { icon: Sparkles,   label: 'AI Insights',   desc: 'Personalised money tips powered by AI' },
]

export default function DashboardPlaceholder() {
  const user = useSelector(selectUser)
  const first = user?.full_name?.split(' ')[0] ?? 'there'

  return (
    <div className="dash-placeholder">
      {/* Greeting */}
      <div className="dash-placeholder__hero">
        <div className="dash-placeholder__badge">
          <Sparkles size={14} />
          Phase 3 in progress
        </div>
        <h1 className="dash-placeholder__title">
          Welcome back, <span>{first}!</span> 👋
        </h1>
        <p className="dash-placeholder__sub">
          Your FinSight AI dashboard is being built. Authentication is live —
          explore your profile and settings while the full dashboard rolls out.
        </p>
        <div className="dash-placeholder__actions">
          <Link to="/profile" className="btn btn-primary">
            <TrendingUp size={16} />
            View Profile
            <ArrowRight size={15} />
          </Link>
          <Link to="/settings" className="btn btn-ghost">
            <span>Settings</span>
          </Link>
        </div>
      </div>

      {/* Feature cards */}
      <div className="dash-placeholder__grid">
        {COMING_SOON.map(({ icon: Icon, label, desc }) => (
          <div key={label} className="dash-feature-card">
            <div className="dash-feature-card__icon">
              <Icon size={22} />
            </div>
            <div>
              <p className="dash-feature-card__label">{label}</p>
              <p className="dash-feature-card__desc">{desc}</p>
            </div>
            <span className="dash-feature-card__badge">Soon</span>
          </div>
        ))}
      </div>
    </div>
  )
}
