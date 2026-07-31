/**
 * FinSight AI — Investment & Net Worth API Service
 */

import api from './api'

export const investmentService = {
  getInvestments: (params = {}) => api.get('/investments/', { params }),
  createInvestment: (data) => api.post('/investments/', data),
  getInvestment: (id) => api.get(`/investments/${id}/`),
  updateInvestment: (id, data) => api.patch(`/investments/${id}/`, data),
  deleteInvestment: (id) => api.delete(`/investments/${id}/`),

  getInvestmentSummary: () => api.get('/investments/summary/'),
  getAssetAllocation: () => api.get('/investments/allocation/'),
  getPortfolioPerformance: (params = {}) => api.get('/investments/performance/', { params }),
  getNetWorth: () => api.get('/net-worth/'),
}

export default investmentService
