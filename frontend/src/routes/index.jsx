/**
 * FinSight AI — Application Routes with Lazy Loading & Code Splitting
 */

import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'

import ProtectedRoute from './ProtectedRoute'
import GuestRoute from './GuestRoute'

// Core Pages (Eagerly loaded for fast initial interaction)
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import ForgotPasswordPage from '../pages/ForgotPasswordPage'
import DashboardLayout from '../layouts/DashboardLayout'
import DashboardPage from '../pages/DashboardPage'

// Lazy-loaded Pages (Code-split for bundle optimization)
const ProfilePage = lazy(() => import('../pages/ProfilePage'))
const SettingsPage = lazy(() => import('../pages/SettingsPage'))
const TransactionsPage = lazy(() => import('../pages/TransactionsPage'))
const IncomePage = lazy(() => import('../pages/IncomePage'))
const ExpensesPage = lazy(() => import('../pages/ExpensesPage'))
const CategoriesPage = lazy(() => import('../pages/CategoriesPage'))
const ReportsPage = lazy(() => import('../pages/ReportsPage'))
const BudgetsPage = lazy(() => import('../pages/BudgetsPage'))
const GoalsPage = lazy(() => import('../pages/GoalsPage'))
const BillsPage = lazy(() => import('../pages/BillsPage'))
const InvestmentsPage = lazy(() => import('../pages/InvestmentsPage'))
const NetWorthPage = lazy(() => import('../pages/NetWorthPage'))
const AIAdvisorPage = lazy(() => import('../pages/AIAdvisorPage'))
const ReceiptsPage = lazy(() => import('../pages/ReceiptsPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

// Admin Lazy Pages
const AdminRoute = lazy(() => import('./AdminRoute'))
const AdminLayout = lazy(() => import('../layouts/AdminLayout'))
const AdminOverviewPage = lazy(() => import('../pages/admin/AdminOverviewPage'))
const AdminUsersPage = lazy(() => import('../pages/admin/AdminUsersPage'))
const AdminCategoriesPage = lazy(() => import('../pages/admin/AdminCategoriesPage'))
const AdminFeedbackPage = lazy(() => import('../pages/admin/AdminFeedbackPage'))
const AdminAnalyticsPage = lazy(() => import('../pages/admin/AdminAnalyticsPage'))
const AdminAIUsagePage = lazy(() => import('../pages/admin/AdminAIUsagePage'))
const AdminReceiptUsagePage = lazy(() => import('../pages/admin/AdminReceiptUsagePage'))
const AdminAuditLogsPage = lazy(() => import('../pages/admin/AdminAuditLogsPage'))

const PageLoader = () => (
  <div style={{
    minHeight: '60vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#818cf8',
    fontSize: '14px',
    fontWeight: '600'
  }}>
    Loading page...
  </div>
)

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* ── Root redirect ──────────────────────────────────── */}
        <Route index element={<Navigate to="/dashboard" replace />} />

        {/* ── Guest-only routes (login / register) ───────────── */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* ── Protected routes (require login) ───────────────── */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/income" element={<IncomePage />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/budgets" element={<BudgetsPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/bills" element={<BillsPage />} />
            <Route path="/investments" element={<InvestmentsPage />} />
            <Route path="/net-worth" element={<NetWorthPage />} />
            <Route path="/ai-advisor" element={<AIAdvisorPage />} />
            <Route path="/receipts" element={<ReceiptsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* ── Admin Console (Requires admin/staff role) ──────── */}
          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminOverviewPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/categories" element={<AdminCategoriesPage />} />
              <Route path="/admin/feedback" element={<AdminFeedbackPage />} />
              <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
              <Route path="/admin/ai-usage" element={<AdminAIUsagePage />} />
              <Route path="/admin/receipt-usage" element={<AdminReceiptUsagePage />} />
              <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
            </Route>
          </Route>
        </Route>

        {/* ── 404 fallback ───────────────────────────────────── */}
        <Route path="404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
