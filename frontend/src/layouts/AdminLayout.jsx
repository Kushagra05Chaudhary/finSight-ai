/**
 * FinSight AI — Admin Console Layout
 * Shell layout with navigation sidebar, admin badge, and content outlet.
 */

import { useState } from 'react'
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  Shield,
  LayoutDashboard,
  Users,
  Tag,
  MessageSquare,
  BarChart3,
  Bot,
  Receipt,
  ShieldCheck,
  ArrowLeft,
  Menu,
  X,
  ChevronRight,
  TrendingUp,
} from 'lucide-react'

import { selectUser } from '../store/authSlice'
import './AdminLayout.css'

const ADMIN_NAV = [
  { to: '/admin',             icon: LayoutDashboard, label: 'Overview',       end: true },
  { to: '/admin/users',       icon: Users,           label: 'Users'           },
  { to: '/admin/categories',  icon: Tag,             label: 'Categories'      },
  { to: '/admin/feedback',    icon: MessageSquare,   label: 'Feedback'        },
  { to: '/admin/analytics',   icon: BarChart3,       label: 'Analytics'       },
  { to: '/admin/ai-usage',    icon: Bot,             label: 'AI Usage'        },
  { to: '/admin/receipt-usage',icon: Receipt,         label: 'Receipt Usage'   },
  { to: '/admin/audit-logs',  icon: ShieldCheck,     label: 'Audit Logs'      },
]

export default function AdminLayout() {
  const user = useSelector(selectUser)
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const avatarInitial = user?.full_name?.charAt(0).toUpperCase() ?? 'A'

  return (
    <div className={`admin-shell${open ? ' admin-shell--open' : ''}`}>
      {/* Mobile Overlay */}
      {open && (
        <div className="admin-overlay" onClick={() => setOpen(false)} aria-hidden="true" />
      )}

      {/* Admin Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar__inner">
          <div className="admin-sidebar__logo">
            <div className="admin-logo-icon">
              <Shield size={20} color="#fff" />
            </div>
            <div className="admin-logo-titles">
              <span className="admin-logo-text">FinSight <span>AI</span></span>
              <span className="admin-badge">Admin Console</span>
            </div>
            <button
              className="admin-sidebar__close"
              onClick={() => setOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="admin-nav" aria-label="Admin Navigation">
            {ADMIN_NAV.map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `admin-nav__item${isActive ? ' admin-nav__item--active' : ''}`
                }
                onClick={() => setOpen(false)}
              >
                <Icon size={18} className="admin-nav__icon" />
                <span>{label}</span>
                <ChevronRight size={14} className="admin-nav__arrow" />
              </NavLink>
            ))}
          </nav>

          <div className="admin-sidebar__footer">
            <Link to="/dashboard" className="admin-back-btn">
              <ArrowLeft size={16} />
              <span>Return to User App</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-topbar__menu"
            onClick={() => setOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={22} />
          </button>
          <div className="admin-topbar__title">
            <TrendingUp size={18} className="admin-topbar__icon" />
            <span>FinSight AI — Platform Administration</span>
          </div>
          <div className="admin-topbar__user">
            <span className="admin-user-name">{user?.full_name ?? 'Admin'}</span>
            <div className="admin-user-avatar">{avatarInitial}</div>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
