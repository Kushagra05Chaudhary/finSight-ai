/**
 * GuestRoute — redirect already-authenticated users to /dashboard.
 * Used on /login, /register, /forgot-password.
 */

import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'
import { selectIsAuthenticated } from '../store/authSlice'

export default function GuestRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated)

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
