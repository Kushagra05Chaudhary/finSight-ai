/**
 * FinSight AI — Receipt scanner API service
 */

import api from "./api"

export const receiptService = {
  uploadReceipt: (file) => {
    const formData = new FormData()
    formData.append("image", file)
    return api.post("/receipts/upload/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
  },
  getReceipts: () => api.get("/receipts/"),
  getReceipt: (id) => api.get(`/receipts/${id}/`),
  updateReceipt: (id, payload) => api.patch(`/receipts/${id}/`, payload),
  extractReceipt: (id) => api.post(`/receipts/${id}/extract/`, {}),
  confirmReceipt: (id, payload) => api.post(`/receipts/${id}/confirm/`, payload),
  deleteReceipt: (id) => api.delete(`/receipts/${id}/`),
}
