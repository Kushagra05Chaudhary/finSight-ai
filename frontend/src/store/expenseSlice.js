/**
 * FinSight AI — Expense Slice (Redux Toolkit)
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { expenseService } from "../services/expenseService"

export const fetchExpenses = createAsyncThunk(
  "expenses/fetchExpenses",
  async (params, { rejectWithValue }) => {
    try {
      const res = await expenseService.getExpenses(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to load expense records." })
    }
  }
)

export const createExpense = createAsyncThunk(
  "expenses/createExpense",
  async (data, { rejectWithValue }) => {
    try {
      const res = await expenseService.createExpense(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to add expense record." })
    }
  }
)

export const updateExpense = createAsyncThunk(
  "expenses/updateExpense",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await expenseService.updateExpense(id, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to update expense record." })
    }
  }
)

export const deleteExpense = createAsyncThunk(
  "expenses/deleteExpense",
  async (id, { rejectWithValue }) => {
    try {
      await expenseService.deleteExpense(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to delete expense record." })
    }
  }
)

const expenseSlice = createSlice({
  name: "expenses",
  initialState: {
    items: [],
    count: 0,
    page: 1,
    totalPages: 1,
    loading: false,
    error: null,
  },
  reducers: {
    clearExpenseError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.results || []
        state.count = action.payload.count || 0
        state.page = action.payload.page || 1
        state.totalPages = action.payload.total_pages || 1
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearExpenseError } = expenseSlice.actions
export default expenseSlice.reducer
