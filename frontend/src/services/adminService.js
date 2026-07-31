/**
 * FinSight AI — Admin & Feedback API Client Service
 */

import apiClient from './api'

export const adminService = {
  // User Management
  fetchAdminUsers: (params) => apiClient.get('/admin/users/', { params }),
  fetchAdminUserDetail: (id) => apiClient.get(`/admin/users/${id}/`),
  updateAdminUserRole: (id, role) => apiClient.patch(`/admin/users/${id}/update/`, { role }),
  activateAdminUser: (id) => apiClient.post(`/admin/users/${id}/activate/`),
  deactivateAdminUser: (id) => apiClient.post(`/admin/users/${id}/deactivate/`),

  // Category Management
  fetchAdminCategories: () => apiClient.get('/admin/categories/'),
  createAdminCategory: (data) => apiClient.post('/admin/categories/', data),
  updateAdminCategory: (id, data) => apiClient.patch(`/admin/categories/${id}/`, data),
  deleteAdminCategory: (id) => apiClient.delete(`/admin/categories/${id}/`),

  // Feedback Management
  fetchAdminFeedback: (params) => apiClient.get('/admin/feedback/', { params }),
  updateAdminFeedback: (id, data) => apiClient.patch(`/admin/feedback/${id}/`, data),
  deleteAdminFeedback: (id) => apiClient.delete(`/admin/feedback/${id}/`),

  // Analytics & System Metrics
  fetchAdminAnalyticsOverview: (params) => apiClient.get('/admin/analytics/overview/', { params }),
  fetchAdminAnalyticsUsers: (params) => apiClient.get('/admin/analytics/users/', { params }),
  fetchAdminAnalyticsTransactions: (params) => apiClient.get('/admin/analytics/transactions/', { params }),
  fetchAdminAnalyticsAI: (params) => apiClient.get('/admin/analytics/ai-usage/', { params }),
  fetchAdminAnalyticsReceipts: (params) => apiClient.get('/admin/analytics/receipts/', { params }),

  // Audit Logs
  fetchAdminAuditLogs: (params) => apiClient.get('/admin/audit-logs/', { params }),

  // Platform Report Export
  exportAdminReport: (format = 'csv', params = {}) =>
    apiClient.get('/admin/reports/export/', {
      params: { format, ...params },
      responseType: 'blob',
    }),

  // User-facing Feedback
  submitUserFeedback: (data) => apiClient.post('/feedback/', data),
  fetchMyUserFeedback: () => apiClient.get('/feedback/my/'),
}

export default adminService
