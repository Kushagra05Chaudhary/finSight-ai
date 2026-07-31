/**
 * FinSight AI — Admin & Feedback Redux Slice
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import adminService from '../services/adminService'

// ── Async Thunks ─────────────────────────────────────────────

export const fetchOverviewAnalytics = createAsyncThunk(
  'admin/fetchOverviewAnalytics',
  async (params, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchAdminAnalyticsOverview(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load platform overview.')
    }
  }
)

export const fetchAdminUsers = createAsyncThunk(
  'admin/fetchAdminUsers',
  async (params, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchAdminUsers(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load user list.')
    }
  }
)

export const fetchAdminUserDetail = createAsyncThunk(
  'admin/fetchAdminUserDetail',
  async (id, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchAdminUserDetail(id)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load user details.')
    }
  }
)

export const updateUserRole = createAsyncThunk(
  'admin/updateUserRole',
  async ({ id, role }, { rejectWithValue }) => {
    try {
      const res = await adminService.updateAdminUserRole(id, role)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to update user role.')
    }
  }
)

export const activateUser = createAsyncThunk(
  'admin/activateUser',
  async (id, { rejectWithValue }) => {
    try {
      const res = await adminService.activateAdminUser(id)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to activate user.')
    }
  }
)

export const deactivateUser = createAsyncThunk(
  'admin/deactivateUser',
  async (id, { rejectWithValue }) => {
    try {
      const res = await adminService.deactivateAdminUser(id)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to deactivate user.')
    }
  }
)

export const fetchAdminCategories = createAsyncThunk(
  'admin/fetchAdminCategories',
  async (_, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchAdminCategories()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load global categories.')
    }
  }
)

export const createGlobalCategory = createAsyncThunk(
  'admin/createGlobalCategory',
  async (data, { rejectWithValue }) => {
    try {
      const res = await adminService.createAdminCategory(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to create global category.')
    }
  }
)

export const updateGlobalCategory = createAsyncThunk(
  'admin/updateGlobalCategory',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await adminService.updateAdminCategory(id, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to update global category.')
    }
  }
)

export const deleteGlobalCategory = createAsyncThunk(
  'admin/deleteGlobalCategory',
  async (id, { rejectWithValue }) => {
    try {
      await adminService.deleteAdminCategory(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to delete global category.')
    }
  }
)

export const fetchAdminFeedback = createAsyncThunk(
  'admin/fetchAdminFeedback',
  async (params, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchAdminFeedback(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load user feedback.')
    }
  }
)

export const updateFeedbackStatus = createAsyncThunk(
  'admin/updateFeedbackStatus',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await adminService.updateAdminFeedback(id, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to update feedback entry.')
    }
  }
)

export const deleteFeedback = createAsyncThunk(
  'admin/deleteFeedback',
  async (id, { rejectWithValue }) => {
    try {
      await adminService.deleteAdminFeedback(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to delete feedback entry.')
    }
  }
)

export const fetchUserGrowthAnalytics = createAsyncThunk(
  'admin/fetchUserGrowthAnalytics',
  async (params, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchAdminAnalyticsUsers(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load user growth analytics.')
    }
  }
)

export const fetchTransactionAnalytics = createAsyncThunk(
  'admin/fetchTransactionAnalytics',
  async (params, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchAdminAnalyticsTransactions(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load transaction activity analytics.')
    }
  }
)

export const fetchAIUsageAnalytics = createAsyncThunk(
  'admin/fetchAIUsageAnalytics',
  async (params, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchAdminAnalyticsAI(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load AI usage analytics.')
    }
  }
)

export const fetchReceiptUsageAnalytics = createAsyncThunk(
  'admin/fetchReceiptUsageAnalytics',
  async (params, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchAdminAnalyticsReceipts(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load receipt processing analytics.')
    }
  }
)

export const fetchAuditLogs = createAsyncThunk(
  'admin/fetchAuditLogs',
  async (params, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchAdminAuditLogs(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load audit logs.')
    }
  }
)

export const submitUserFeedback = createAsyncThunk(
  'admin/submitUserFeedback',
  async (data, { rejectWithValue }) => {
    try {
      const res = await adminService.submitUserFeedback(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to submit feedback.')
    }
  }
)

export const fetchMyUserFeedback = createAsyncThunk(
  'admin/fetchMyUserFeedback',
  async (_, { rejectWithValue }) => {
    try {
      const res = await adminService.fetchMyUserFeedback()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to load my feedback.')
    }
  }
)

// ── Slice Definition ─────────────────────────────────────────

const initialState = {
  overview: null,
  users: { count: 0, results: [] },
  selectedUser: null,
  categories: [],
  feedback: { count: 0, results: [] },
  userAnalytics: null,
  transactionAnalytics: null,
  aiUsageAnalytics: null,
  receiptUsageAnalytics: null,
  auditLogs: { count: 0, results: [] },
  myFeedback: { count: 0, results: [] },
  loading: false,
  error: null,
}

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearAdminError: (state) => {
      state.error = null
    },
    clearSelectedUser: (state) => {
      state.selectedUser = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Overview
      .addCase(fetchOverviewAnalytics.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchOverviewAnalytics.fulfilled, (state, action) => { state.loading = false; state.overview = action.payload })
      .addCase(fetchOverviewAnalytics.rejected, (state, action) => { state.loading = false; state.error = action.payload })

      // Users
      .addCase(fetchAdminUsers.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => { state.loading = false; state.users = action.payload })
      .addCase(fetchAdminUsers.rejected, (state, action) => { state.loading = false; state.error = action.payload })

      .addCase(fetchAdminUserDetail.fulfilled, (state, action) => { state.selectedUser = action.payload })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        if (state.selectedUser && state.selectedUser.id === action.payload.id) {
          state.selectedUser = action.payload
        }
        state.users.results = state.users.results.map(u => u.id === action.payload.id ? { ...u, role: action.payload.role } : u)
      })
      .addCase(activateUser.fulfilled, (state, action) => {
        if (state.selectedUser && state.selectedUser.id === action.payload.id) {
          state.selectedUser = action.payload
        }
        state.users.results = state.users.results.map(u => u.id === action.payload.id ? { ...u, is_active: true } : u)
      })
      .addCase(deactivateUser.fulfilled, (state, action) => {
        if (state.selectedUser && state.selectedUser.id === action.payload.id) {
          state.selectedUser = action.payload
        }
        state.users.results = state.users.results.map(u => u.id === action.payload.id ? { ...u, is_active: false } : u)
      })

      // Categories
      .addCase(fetchAdminCategories.fulfilled, (state, action) => { state.categories = action.payload })
      .addCase(createGlobalCategory.fulfilled, (state, action) => { state.categories.push(action.payload) })
      .addCase(updateGlobalCategory.fulfilled, (state, action) => {
        state.categories = state.categories.map(c => c.id === action.payload.id ? action.payload : c)
      })
      .addCase(deleteGlobalCategory.fulfilled, (state, action) => {
        state.categories = state.categories.filter(c => c.id !== action.payload)
      })

      // Feedback
      .addCase(fetchAdminFeedback.fulfilled, (state, action) => { state.feedback = action.payload })
      .addCase(updateFeedbackStatus.fulfilled, (state, action) => {
        state.feedback.results = state.feedback.results.map(f => f.id === action.payload.id ? action.payload : f)
      })
      .addCase(deleteFeedback.fulfilled, (state, action) => {
        state.feedback.results = state.feedback.results.filter(f => f.id !== action.payload)
      })

      // Analytics
      .addCase(fetchUserGrowthAnalytics.fulfilled, (state, action) => { state.userAnalytics = action.payload })
      .addCase(fetchTransactionAnalytics.fulfilled, (state, action) => { state.transactionAnalytics = action.payload })
      .addCase(fetchAIUsageAnalytics.fulfilled, (state, action) => { state.aiUsageAnalytics = action.payload })
      .addCase(fetchReceiptUsageAnalytics.fulfilled, (state, action) => { state.receiptUsageAnalytics = action.payload })

      // Audit Logs
      .addCase(fetchAuditLogs.fulfilled, (state, action) => { state.auditLogs = action.payload })

      // My Feedback
      .addCase(fetchMyUserFeedback.fulfilled, (state, action) => { state.myFeedback = action.payload })
      .addCase(submitUserFeedback.fulfilled, (state, action) => {
        state.myFeedback.results = [action.payload, ...(state.myFeedback.results || [])]
      })
  },
})

export const { clearAdminError, clearSelectedUser } = adminSlice.actions
export default adminSlice.reducer
