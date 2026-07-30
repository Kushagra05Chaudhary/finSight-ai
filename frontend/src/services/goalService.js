/**
 * FinSight AI — Savings Goal API Service
 */

import api from './api'

export const goalService = {
  /** GET /api/goals/ */
  getGoals: (params) => api.get('/goals/', { params }),

  /** GET /api/goals/summary/ */
  getGoalSummary: () => api.get('/goals/summary/'),

  /** POST /api/goals/ */
  createGoal: (data) => api.post('/goals/', data),

  /** GET /api/goals/{id}/ */
  getGoal: (id) => api.get(`/goals/${id}/`),

  /** PATCH /api/goals/{id}/ */
  updateGoal: (id, data) => api.patch(`/goals/${id}/`, data),

  /** DELETE /api/goals/{id}/ */
  deleteGoal: (id) => api.delete(`/goals/${id}/`),

  /** POST /api/goals/{id}/contribute/ */
  contribute: (id, amount) => api.post(`/goals/${id}/contribute/`, { amount }),
}
