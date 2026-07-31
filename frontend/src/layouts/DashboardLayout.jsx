/**
 * FinSight AI — Dashboard Layout
 * Authenticated shell: sidebar + top nav + content outlet.
 */

import { useEffect, useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  TrendingUp,
  LayoutDashboard,
  ListFilter,
  CreditCard,
  Tag,
  BarChart3,
  BellRing,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Wallet,
  Target,
  PieChart,
  Landmark,
  Bot,
  Receipt,
  Shield,
  MessageSquare,
} from 'lucide-react'


import { logoutUser, fetchProfile, selectUser } from '../store/authSlice'
import FeedbackModal from '../components/FeedbackModal'
import './DashboardLayout.css'

const NAV_ITEMS = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/transactions', icon: ListFilter,      label: 'Transactions' },
  { to: '/income',       icon: TrendingUp,      label: 'Income'       },
  { to: '/expenses',     icon: CreditCard,      label: 'Expenses'     },
  { to: '/categories',   icon: Tag,             label: 'Categories'   },
  { to: '/budgets',      icon: Wallet,          label: 'Budgets'      },
  { to: '/goals',        icon: Target,          label: 'Savings Goals'},
  { to: '/investments',  icon: PieChart,        label: 'Investments'  },
  { to: '/net-worth',    icon: Landmark,        label: 'Net Worth'    },
  { to: '/ai-advisor',   icon: Bot,             label: 'AI Advisor'   },
  { to: '/receipts',     icon: Receipt,         label: 'Receipts'     },
  { to: '/reports',      icon: BarChart3,       label: 'Reports'      },
  { to: '/bills',        icon: BellRing,        label: 'Bills'        },
  { to: '/profile',      icon: User,            label: 'Profile'      },
  { to: '/settings',     icon: Settings,        label: 'Settings'     },
]


export default function DashboardLayout() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const user      = useSelector(selectUser)
  const [open, setOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)

  const isAdmin = user?.is_staff || user?.role === 'admin' || user?.is_superuser

  useEffect(() => {
    dispatch(fetchProfile())
  }, [dispatch])

  const handleLogout = async () => {
    await dispatch(logoutUser())
    navigate('/login')
  }

  const avatarInitial = user?.full_name?.charAt(0).toUpperCase() ?? 'U'

  return (
    <div className={`dash-shell${open ? ' dash-shell--open' : ''}`}>
      {/* Mobile Backdrop */}
      {open && (
        <div className="dash-overlay" onClick={() => setOpen(false)} aria-hidden="true" />
      )}

      {/* ── Sidebar Navigation ─────────────────────────── */}
      <aside className="dash-sidebar">
        <div className="dash-sidebar__inner">

          {/* Logo */}
          <div className="dash-sidebar__logo">
            <div className="dash-logo-icon" aria-hidden="true">
              <TrendingUp size={20} color="#fff" />
            </div>
            <span className="dash-logo-text">
              FinSight <span>AI</span>
            </span>

            <button
              className="dash-sidebar__close"
              onClick={() => setOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          {/* Nav List */}
          <nav className="dash-nav" aria-label="Main Navigation">
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `dash-nav__item admin-sidebar-link${isActive ? ' dash-nav__item--active' : ''}`
                }
                onClick={() => setOpen(false)}
                style={{
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(67, 56, 202, 0.2) 100%)',
                  border: '1px solid rgba(99, 102, 241, 0.4)',
                  color: '#818cf8',
                  marginBottom: '10px',
                  fontWeight: '600'
                }}
              >
                <Shield size={18} className="dash-nav__icon" color="#818cf8" />
                <span>Admin Console</span>
                <ChevronRight size={14} className="dash-nav__arrow" />
              </NavLink>
            )}

            {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `dash-nav__item${isActive ? ' dash-nav__item--active' : ''}`
                }
                onClick={() => setOpen(false)}
              >
                <Icon size={18} className="dash-nav__icon" />
                <span>{label}</span>
                <ChevronRight size={14} className="dash-nav__arrow" />
              </NavLink>
            ))}
          </nav>

          {/* User card + logout */}
          <div className="dash-sidebar__footer">
            <button
              className="dash-logout-btn"
              style={{ marginBottom: '8px', background: '#1e293b', color: '#818cf8' }}
              onClick={() => setFeedbackOpen(true)}
            >
              <MessageSquare size={16} />
              <span>Help & Feedback</span>
            </button>

            <div className="dash-user-card">
              <div className="dash-user-avatar" aria-hidden="true">
                {user?.avatar_url
                  ? <img src={user.avatar_url} alt={user.full_name} />
                  : avatarInitial
                }
              </div>
              <div className="dash-user-info">
                <p className="dash-user-name">{user?.full_name ?? 'User'}</p>
                <p className="dash-user-email">{user?.email ?? ''}</p>
              </div>
            </div>

            <button
              id="logout-btn"
              className="dash-logout-btn"
              onClick={handleLogout}
              aria-label="Log out"
            >
              <LogOut size={16} />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main content ──────────────────────────────── */}
      <div className="dash-main">
        {/* Top bar (mobile) */}
        <header className="dash-topbar">
          <button
            className="dash-topbar__menu"
            onClick={() => setOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={22} />
          </button>
          <div className="dash-topbar__logo">
            <TrendingUp size={18} color="#fff" />
            <span>FinSight <strong>AI</strong></span>
          </div>
          <div className="dash-topbar__avatar" aria-hidden="true">
            {user?.avatar_url
              ? <img src={user.avatar_url} alt="" />
              : avatarInitial
            }
          </div>
        </header>

        {/* Page content */}
        <main className="dash-content">
          <Outlet />
        </main>
      </div>

      <FeedbackModal isOpen={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </div>
  )
}
