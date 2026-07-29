/**
 * FinSight AI — Application Routes
 */

import { Routes, Route, Navigate } from 'react-router-dom'

import ProtectedRoute          from './ProtectedRoute'
import GuestRoute              from './GuestRoute'

import LoginPage               from '../pages/LoginPage'
import RegisterPage            from '../pages/RegisterPage'
import ForgotPasswordPage      from '../pages/ForgotPasswordPage'

import DashboardLayout         from '../layouts/DashboardLayout'
import DashboardPlaceholder    from '../pages/DashboardPlaceholder'
import ProfilePage             from '../pages/ProfilePage'
import SettingsPage            from '../pages/SettingsPage'

export default function AppRoutes() {
  return (
    <Routes>
      {/* ── Root redirect ──────────────────────────────────── */}
      <Route index element={<Navigate to="/dashboard" replace />} />

      {/* ── Guest-only routes (login / register) ───────────── */}
      <Route element={<GuestRoute />}>
        <Route path="/login"           element={<LoginPage />} />
        <Route path="/register"        element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* ── Protected routes (require login) ───────────────── */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPlaceholder />} />
          <Route path="/profile"   element={<ProfilePage />} />
          <Route path="/settings"  element={<SettingsPage />} />
        </Route>
      </Route>

      {/* ── 404 fallback ───────────────────────────────────── */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
