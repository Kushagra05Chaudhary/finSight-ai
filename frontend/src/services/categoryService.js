/**
 * FinSight AI — Category API Service
 */

import api from "./api"

export const categoryService = {
  getCategories: (params) => api.get("/categories/", { params }),
  createCategory: (data) => api.post("/categories/", data),
  updateCategory: (id, data) => api.patch(`/categories/${id}/`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}/`),
}
