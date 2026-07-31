/**
 * FinSight AI — Admin Route Guard
 * Enforces admin-only access for /admin/* routes.
 */

import { useSelector } from 'react-redux'
import { Navigate, Outlet, Link } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { selectUser, selectIsAuthenticated } from '../store/authSlice'

export default function AdminRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const user = useSelector(selectUser)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const isAdmin = user?.is_staff || user?.role === 'admin' || user?.is_superuser

  if (!isAdmin) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0f172a',
        color: '#f8fafc',
        padding: '24px',
        textAlign: 'center'
      }}>
        <div style={{
          maxWidth: '440px',
          background: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '36px 28px',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(239, 68, 68, 0.15)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '20px',
            color: '#ef4444'
          }}>
            <ShieldAlert size={32} />
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '10px' }}>
            403 — Admin Access Required
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.6', marginBottom: '28px' }}>
            You do not have permission to access the FinSight AI Admin Console. This area is restricted to system administrators only.
          </p>
          <Link
            to="/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: '#fff',
              padding: '12px 24px',
              borderRadius: '10px',
              fontWeight: '600',
              textDecoration: 'none',
              fontSize: '14px',
              transition: 'all 0.2s ease'
            }}
          >
            <ArrowLeft size={16} />
            Return to User Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return <Outlet />
}
