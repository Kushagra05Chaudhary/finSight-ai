/**
 * FinSight AI — Auth Slice (Redux Toolkit)
 *
 * State shape:
 *   user          : object | null   — safe user profile (no password)
 *   accessToken   : string | null
 *   refreshToken  : string | null
 *   isAuthenticated : boolean
 *   loading       : boolean
 *   error         : string | null
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { authService }                   from '../services/authService'
import { TOKEN_KEYS }                    from '../services/api'

// ── Helpers ────────────────────────────────────────────────────

const _persist = (access, refresh) => {
  localStorage.setItem(TOKEN_KEYS.access,  access)
  localStorage.setItem(TOKEN_KEYS.refresh, refresh)
}

const _clear = () => {
  localStorage.removeItem(TOKEN_KEYS.access)
  localStorage.removeItem(TOKEN_KEYS.refresh)
}

const _initialState = () => ({
  user:            null,
  accessToken:     localStorage.getItem(TOKEN_KEYS.access)  || null,
  refreshToken:    localStorage.getItem(TOKEN_KEYS.refresh) || null,
  isAuthenticated: !!localStorage.getItem(TOKEN_KEYS.access),
  loading:         false,
  error:           null,
})

// ── Async Thunks ───────────────────────────────────────────────

export const registerUser = createAsyncThunk(
  'auth/register',
  async (data, { rejectWithValue }) => {
    try {
      const res = await authService.register(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Registration failed.' })
    }
  },
)

export const loginUser = createAsyncThunk(
  'auth/login',
  async (data, { rejectWithValue }) => {
    try {
      const res = await authService.login(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Login failed.' })
    }
  },
)

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { refreshToken } = getState().auth
      if (refreshToken) await authService.logout(refreshToken)
    } catch {
      // Silently ignore — clear state regardless
    }
  },
)

export const fetchProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const res = await authService.getProfile()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to load profile.' })
    }
  },
)

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (formData, { rejectWithValue }) => {
    try {
      const res = await authService.updateProfile(formData)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to update profile.' })
    }
  },
)

export const changePassword = createAsyncThunk(
  'auth/changePassword',
  async (data, { rejectWithValue }) => {
    try {
      const res = await authService.changePassword(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to change password.' })
    }
  },
)

// ── Slice ─────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState: _initialState(),
  reducers: {
    // Called by the api.js 'fs:auth:expired' event listener
    forceLogout(state) {
      _clear()
      state.user            = null
      state.accessToken     = null
      state.refreshToken    = null
      state.isAuthenticated = false
      state.error           = null
    },
    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // ── Register ───────────────────────────────────────────────
    builder
      .addCase(registerUser.pending,  (state) => { state.loading = true;  state.error = null })
      .addCase(registerUser.fulfilled, (state, { payload }) => {
        state.loading         = false
        state.user            = payload.user
        state.accessToken     = payload.tokens.access
        state.refreshToken    = payload.tokens.refresh
        state.isAuthenticated = true
        _persist(payload.tokens.access, payload.tokens.refresh)
      })
      .addCase(registerUser.rejected, (state, { payload }) => {
        state.loading = false
        state.error   = payload
      })

    // ── Login ──────────────────────────────────────────────────
    builder
      .addCase(loginUser.pending,  (state) => { state.loading = true;  state.error = null })
      .addCase(loginUser.fulfilled, (state, { payload }) => {
        state.loading         = false
        state.user            = payload.user
        state.accessToken     = payload.access
        state.refreshToken    = payload.refresh
        state.isAuthenticated = true
        _persist(payload.access, payload.refresh)
      })
      .addCase(loginUser.rejected, (state, { payload }) => {
        state.loading = false
        state.error   = payload
      })

    // ── Logout ─────────────────────────────────────────────────
    builder
      .addCase(logoutUser.fulfilled, (state) => {
        _clear()
        state.user            = null
        state.accessToken     = null
        state.refreshToken    = null
        state.isAuthenticated = false
        state.error           = null
      })

    // ── Fetch Profile ──────────────────────────────────────────
    builder
      .addCase(fetchProfile.pending,  (state) => { state.loading = true })
      .addCase(fetchProfile.fulfilled, (state, { payload }) => {
        state.loading = false
        state.user    = payload
      })
      .addCase(fetchProfile.rejected, (state, { payload }) => {
        state.loading = false
        state.error   = payload
      })

    // ── Update Profile ─────────────────────────────────────────
    builder
      .addCase(updateProfile.pending,  (state) => { state.loading = true;  state.error = null })
      .addCase(updateProfile.fulfilled, (state, { payload }) => {
        state.loading = false
        state.user    = payload.user
      })
      .addCase(updateProfile.rejected, (state, { payload }) => {
        state.loading = false
        state.error   = payload
      })

    // ── Change Password ────────────────────────────────────────
    builder
      .addCase(changePassword.pending,  (state) => { state.loading = true;  state.error = null })
      .addCase(changePassword.fulfilled, (state, { payload }) => {
        state.loading      = false
        state.accessToken  = payload.tokens.access
        state.refreshToken = payload.tokens.refresh
        _persist(payload.tokens.access, payload.tokens.refresh)
      })
      .addCase(changePassword.rejected, (state, { payload }) => {
        state.loading = false
        state.error   = payload
      })
  },
})

export const { forceLogout, clearError } = authSlice.actions

// ── Selectors ──────────────────────────────────────────────────
export const selectAuth            = (state) => state.auth
export const selectUser            = (state) => state.auth.user
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated
export const selectAuthLoading     = (state) => state.auth.loading
export const selectAuthError       = (state) => state.auth.error

export default authSlice.reducer
