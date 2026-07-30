/**
 * FinSight AI — Axios API Instance
 *
 * Features:
 *  - Base URL from env (VITE_API_BASE_URL)
 *  - Attaches Authorization: Bearer <access_token> on every request
 *  - Automatically retries a failed (401) request once after refreshing the
 *    access token using the stored refresh token
 *  - Clears auth state and redirects to /login on unrecoverable 401
 */

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// Keys used to persist tokens in localStorage
export const TOKEN_KEYS = {
  access:  'fs_access_token',
  refresh: 'fs_refresh_token',
}

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor — attach access token ──────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEYS.access)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// ── Response interceptor — auto-refresh on 401 ────────────────
let isRefreshing  = false
let pendingQueue  = []   // [{ resolve, reject }]

const processQueue = (error, token = null) => {
  pendingQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(token),
  )
  pendingQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error)
    }

    const refreshToken = localStorage.getItem(TOKEN_KEYS.refresh)
    if (!refreshToken) {
      _clearAndRedirect()
      return Promise.reject(error)
    }

    if (isRefreshing) {
      // Queue the request until the refresh resolves
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject })
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`
        return api(original)
      })
    }

    original._retry = true
    isRefreshing    = true

    try {
      const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
        refresh: refreshToken,
      })
      const newAccess  = data.access
      const newRefresh = data.refresh  // rotation enabled

      localStorage.setItem(TOKEN_KEYS.access,  newAccess)
      if (newRefresh) localStorage.setItem(TOKEN_KEYS.refresh, newRefresh)

      api.defaults.headers.common.Authorization = `Bearer ${newAccess}`
      processQueue(null, newAccess)

      original.headers.Authorization = `Bearer ${newAccess}`
      return api(original)
    } catch (refreshError) {
      processQueue(refreshError, null)
      _clearAndRedirect()
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  },
)

function _clearAndRedirect() {
  localStorage.removeItem(TOKEN_KEYS.access)
  localStorage.removeItem(TOKEN_KEYS.refresh)
  // Avoid circular import — dispatch handled by the auth slice listener
  window.dispatchEvent(new CustomEvent('fs:auth:expired'))
}

export default api
