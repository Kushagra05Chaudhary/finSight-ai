/**
 * FinSight AI — Budget Redux Slice
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { budgetService } from '../services/budgetService'

// ── Thunks ─────────────────────────────────────────────────────

export const fetchBudgets = createAsyncThunk(
  'budgets/fetchBudgets',
  async (month, { rejectWithValue }) => {
    try {
      const res = await budgetService.getBudgets(month)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to load budgets.' })
    }
  }
)

export const fetchBudgetSummary = createAsyncThunk(
  'budgets/fetchBudgetSummary',
  async (month, { rejectWithValue }) => {
    try {
      const res = await budgetService.getBudgetSummary(month)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to load budget summary.' })
    }
  }
)

export const createBudget = createAsyncThunk(
  'budgets/createBudget',
  async (data, { rejectWithValue }) => {
    try {
      const res = await budgetService.createBudget(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to create budget.' })
    }
  }
)

export const updateBudget = createAsyncThunk(
  'budgets/updateBudget',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await budgetService.updateBudget(id, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to update budget.' })
    }
  }
)

export const deleteBudget = createAsyncThunk(
  'budgets/deleteBudget',
  async (id, { rejectWithValue }) => {
    try {
      await budgetService.deleteBudget(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to delete budget.' })
    }
  }
)

// ── Slice ───────────────────────────────────────────────────────

const budgetSlice = createSlice({
  name: 'budgets',
  initialState: {
    items: [],
    summary: null,
    loading: false,
    loadingSummary: false,
    error: null,
  },
  reducers: {
    clearBudgetError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchBudgets
      .addCase(fetchBudgets.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchBudgets.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // fetchBudgetSummary
      .addCase(fetchBudgetSummary.pending, (state) => {
        state.loadingSummary = true
      })
      .addCase(fetchBudgetSummary.fulfilled, (state, action) => {
        state.loadingSummary = false
        state.summary = action.payload
      })
      .addCase(fetchBudgetSummary.rejected, (state, action) => {
        state.loadingSummary = false
        state.error = action.payload
      })

      // createBudget
      .addCase(createBudget.fulfilled, (state, action) => {
        state.items.push(action.payload)
      })
      .addCase(createBudget.rejected, (state, action) => {
        state.error = action.payload
      })

      // updateBudget
      .addCase(updateBudget.fulfilled, (state, action) => {
        const idx = state.items.findIndex((b) => b.id === action.payload.id)
        if (idx !== -1) state.items[idx] = action.payload
      })
      .addCase(updateBudget.rejected, (state, action) => {
        state.error = action.payload
      })

      // deleteBudget
      .addCase(deleteBudget.fulfilled, (state, action) => {
        state.items = state.items.filter((b) => b.id !== action.payload)
      })
      .addCase(deleteBudget.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { clearBudgetError } = budgetSlice.actions
export default budgetSlice.reducer
