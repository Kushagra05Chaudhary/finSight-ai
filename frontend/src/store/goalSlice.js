/**
 * FinSight AI — Savings Goal Redux Slice
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { goalService } from '../services/goalService'

// ── Thunks ─────────────────────────────────────────────────────

export const fetchGoals = createAsyncThunk(
  'goals/fetchGoals',
  async (params, { rejectWithValue }) => {
    try {
      const res = await goalService.getGoals(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to load goals.' })
    }
  }
)

export const fetchGoalSummary = createAsyncThunk(
  'goals/fetchGoalSummary',
  async (_, { rejectWithValue }) => {
    try {
      const res = await goalService.getGoalSummary()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to load goal summary.' })
    }
  }
)

export const createGoal = createAsyncThunk(
  'goals/createGoal',
  async (data, { rejectWithValue }) => {
    try {
      const res = await goalService.createGoal(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to create goal.' })
    }
  }
)

export const updateGoal = createAsyncThunk(
  'goals/updateGoal',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await goalService.updateGoal(id, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to update goal.' })
    }
  }
)

export const deleteGoal = createAsyncThunk(
  'goals/deleteGoal',
  async (id, { rejectWithValue }) => {
    try {
      await goalService.deleteGoal(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to delete goal.' })
    }
  }
)

export const contributeToGoal = createAsyncThunk(
  'goals/contributeToGoal',
  async ({ id, amount }, { rejectWithValue }) => {
    try {
      const res = await goalService.contribute(id, amount)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: 'Failed to add contribution.' })
    }
  }
)

// ── Slice ───────────────────────────────────────────────────────

const goalSlice = createSlice({
  name: 'goals',
  initialState: {
    items: [],
    summary: null,
    loading: false,
    loadingSummary: false,
    error: null,
  },
  reducers: {
    clearGoalError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchGoals
      .addCase(fetchGoals.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchGoals.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchGoals.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // fetchGoalSummary
      .addCase(fetchGoalSummary.pending, (state) => {
        state.loadingSummary = true
      })
      .addCase(fetchGoalSummary.fulfilled, (state, action) => {
        state.loadingSummary = false
        state.summary = action.payload
      })
      .addCase(fetchGoalSummary.rejected, (state, action) => {
        state.loadingSummary = false
        state.error = action.payload
      })

      // createGoal
      .addCase(createGoal.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
      })
      .addCase(createGoal.rejected, (state, action) => {
        state.error = action.payload
      })

      // updateGoal
      .addCase(updateGoal.fulfilled, (state, action) => {
        const idx = state.items.findIndex((g) => g.id === action.payload.id)
        if (idx !== -1) state.items[idx] = action.payload
      })
      .addCase(updateGoal.rejected, (state, action) => {
        state.error = action.payload
      })

      // deleteGoal
      .addCase(deleteGoal.fulfilled, (state, action) => {
        state.items = state.items.filter((g) => g.id !== action.payload)
      })

      // contributeToGoal — update goal in-place
      .addCase(contributeToGoal.fulfilled, (state, action) => {
        const idx = state.items.findIndex((g) => g.id === action.payload.id)
        if (idx !== -1) state.items[idx] = action.payload
      })
      .addCase(contributeToGoal.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { clearGoalError } = goalSlice.actions
export default goalSlice.reducer
