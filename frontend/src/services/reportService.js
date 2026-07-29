/**
 * FinSight AI — Reports & Analytics API Service
 */

import api from "./api"

export const reportService = {
  getDashboardSummary: (params) => api.get("/dashboard/summary/", { params }),
  getExpenseBreakdown: (params) => api.get("/reports/expense-breakdown/", { params }),
  getCashFlow: (params) => api.get("/reports/cash-flow/", { params }),
  getIncomeExpenseTrend: (params) => api.get("/reports/income-expense-trend/", { params }),
  getCategoryComparison: (params) => api.get("/reports/category-comparison/", { params }),
  getExportBlob: (params, format = "csv") => {
    return api.get("/reports/export/", {
      params: { ...params, format },
      responseType: "blob",
    })
  },
}
