/**
 * FinSight AI — Income Slice (Redux Toolkit)
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { incomeService } from "../services/incomeService"

export const fetchIncomes = createAsyncThunk(
  "income/fetchIncomes",
  async (params, { rejectWithValue }) => {
    try {
      const res = await incomeService.getIncomes(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to load income records." })
    }
  }
)

export const createIncome = createAsyncThunk(
  "income/createIncome",
  async (data, { rejectWithValue }) => {
    try {
      const res = await incomeService.createIncome(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to add income record." })
    }
  }
)

export const updateIncome = createAsyncThunk(
  "income/updateIncome",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await incomeService.updateIncome(id, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to update income record." })
    }
  }
)

export const deleteIncome = createAsyncThunk(
  "income/deleteIncome",
  async (id, { rejectWithValue }) => {
    try {
      await incomeService.deleteIncome(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to delete income record." })
    }
  }
)

const incomeSlice = createSlice({
  name: "income",
  initialState: {
    items: [],
    count: 0,
    page: 1,
    totalPages: 1,
    loading: false,
    error: null,
  },
  reducers: {
    clearIncomeError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIncomes.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchIncomes.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.results || []
        state.count = action.payload.count || 0
        state.page = action.payload.page || 1
        state.totalPages = action.payload.total_pages || 1
      })
      .addCase(fetchIncomes.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearIncomeError } = incomeSlice.actions
export default incomeSlice.reducer
