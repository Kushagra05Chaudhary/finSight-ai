/**
 * FinSight AI — Income API Service
 */

import api from "./api"

export const incomeService = {
  getIncomes: (params) => api.get("/income/", { params }),
  getIncome: (id) => api.get(`/income/${id}/`),
  createIncome: (data) => api.post("/income/", data),
  updateIncome: (id, data) => api.patch(`/income/${id}/`, data),
  deleteIncome: (id) => api.delete(`/income/${id}/`),
}
