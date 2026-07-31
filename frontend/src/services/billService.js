import api from './api'

export const billService = {
  list: (params) => api.get('/bills/', { params }),
  create: (data) => api.post('/bills/', data),
  update: (id, data) => api.patch(`/bills/${id}/`, data),
  remove: (id) => api.delete(`/bills/${id}/`),
  pay: (id, data = {}) => api.post(`/bills/${id}/pay/`, data),
}
