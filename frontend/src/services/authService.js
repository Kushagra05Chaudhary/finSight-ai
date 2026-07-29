/**
 * FinSight AI — Auth API Service
 * Thin wrappers around the backend auth endpoints.
 */

import api from './api'

export const authService = {
  register: (data) =>
    api.post('/auth/register/', data),

  login: (data) =>
    api.post('/auth/login/', data),

  logout: (refreshToken) =>
    api.post('/auth/logout/', { refresh: refreshToken }),

  refreshToken: (refreshToken) =>
    api.post('/auth/token/refresh/', { refresh: refreshToken }),

  getProfile: () =>
    api.get('/auth/profile/'),

  /**
   * Update profile. Accepts either a plain object (JSON) or a FormData
   * instance (for avatar file uploads). Content-Type is auto-detected.
   */
  updateProfile: (data) => {
    const isFormData = data instanceof FormData
    return api.patch('/auth/profile/', data, {
      headers: isFormData
        ? { 'Content-Type': 'multipart/form-data' }
        : { 'Content-Type': 'application/json' },
    })
  },

  changePassword: (data) =>
    api.post('/auth/change-password/', data),
}
