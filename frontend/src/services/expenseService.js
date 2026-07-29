/**
 * FinSight AI — Expense API Service
 */

import api from "./api"

export const expenseService = {
  getExpenses: (params) => api.get("/expenses/", { params }),
  getExpense: (id) => api.get(`/expenses/${id}/`),
  createExpense: (data) => {
    const isFormData = data instanceof FormData
    return api.post("/expenses/", data, {
      headers: isFormData ? { "Content-Type": "multipart/form-data" } : { "Content-Type": "application/json" },
    })
  },
  updateExpense: (id, data) => {
    const isFormData = data instanceof FormData
    return api.patch(`/expenses/${id}/`, data, {
      headers: isFormData ? { "Content-Type": "multipart/form-data" } : { "Content-Type": "application/json" },
    })
  },
  deleteExpense: (id) => api.delete(`/expenses/${id}/`),
}
