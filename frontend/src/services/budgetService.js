/**
 * FinSight AI — Budget API Service
 */

import api from './api'

export const budgetService = {
  /** GET /api/budgets/?month=YYYY-MM */
  getBudgets: (month) =>
    api.get('/budgets/', { params: month ? { month } : {} }),

  /** GET /api/budgets/summary/?month=YYYY-MM */
  getBudgetSummary: (month) =>
    api.get('/budgets/summary/', { params: month ? { month } : {} }),

  /** POST /api/budgets/ */
  createBudget: (data) => api.post('/budgets/', data),

  /** GET /api/budgets/{id}/ */
  getBudget: (id) => api.get(`/budgets/${id}/`),

  /** PATCH /api/budgets/{id}/ */
  updateBudget: (id, data) => api.patch(`/budgets/${id}/`, data),

  /** DELETE /api/budgets/{id}/ */
  deleteBudget: (id) => api.delete(`/budgets/${id}/`),
}
