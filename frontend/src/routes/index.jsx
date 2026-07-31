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
import DashboardPage           from '../pages/DashboardPage'
import ProfilePage             from '../pages/ProfilePage'
import SettingsPage            from '../pages/SettingsPage'
import TransactionsPage        from '../pages/TransactionsPage'
import IncomePage              from '../pages/IncomePage'
import ExpensesPage            from '../pages/ExpensesPage'
import CategoriesPage          from '../pages/CategoriesPage'
import ReportsPage             from '../pages/ReportsPage'
import BudgetsPage             from '../pages/BudgetsPage'
import GoalsPage               from '../pages/GoalsPage'
import BillsPage               from '../pages/BillsPage'
import InvestmentsPage         from '../pages/InvestmentsPage'
import NetWorthPage            from '../pages/NetWorthPage'
import AIAdvisorPage           from '../pages/AIAdvisorPage'
import ReceiptsPage            from '../pages/ReceiptsPage'

import AdminRoute              from './AdminRoute'
import AdminLayout             from '../layouts/AdminLayout'
import AdminOverviewPage       from '../pages/admin/AdminOverviewPage'
import AdminUsersPage          from '../pages/admin/AdminUsersPage'
import AdminCategoriesPage     from '../pages/admin/AdminCategoriesPage'
import AdminFeedbackPage       from '../pages/admin/AdminFeedbackPage'
import AdminAnalyticsPage      from '../pages/admin/AdminAnalyticsPage'
import AdminAIUsagePage        from '../pages/admin/AdminAIUsagePage'
import AdminReceiptUsagePage   from '../pages/admin/AdminReceiptUsagePage'
import AdminAuditLogsPage      from '../pages/admin/AdminAuditLogsPage'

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
          <Route path="/dashboard"    element={<DashboardPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/income"       element={<IncomePage />} />
          <Route path="/expenses"     element={<ExpensesPage />} />
          <Route path="/categories"   element={<CategoriesPage />} />
          <Route path="/reports"      element={<ReportsPage />} />
          <Route path="/budgets"      element={<BudgetsPage />} />
          <Route path="/goals"        element={<GoalsPage />} />
          <Route path="/bills"        element={<BillsPage />} />
          <Route path="/investments"  element={<InvestmentsPage />} />
          <Route path="/net-worth"    element={<NetWorthPage />} />
          <Route path="/ai-advisor"   element={<AIAdvisorPage />} />
          <Route path="/receipts"     element={<ReceiptsPage />} />
          <Route path="/profile"      element={<ProfilePage />} />
          <Route path="/settings"     element={<SettingsPage />} />
        </Route>

        {/* ── Admin Console (Requires admin/staff role) ──────── */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin"               element={<AdminOverviewPage />} />
            <Route path="/admin/users"         element={<AdminUsersPage />} />
            <Route path="/admin/categories"    element={<AdminCategoriesPage />} />
            <Route path="/admin/feedback"      element={<AdminFeedbackPage />} />
            <Route path="/admin/analytics"     element={<AdminAnalyticsPage />} />
            <Route path="/admin/ai-usage"      element={<AdminAIUsagePage />} />
            <Route path="/admin/receipt-usage" element={<AdminReceiptUsagePage />} />
            <Route path="/admin/audit-logs"    element={<AdminAuditLogsPage />} />
          </Route>
        </Route>
      </Route>

      {/* ── 404 fallback ───────────────────────────────────── */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
