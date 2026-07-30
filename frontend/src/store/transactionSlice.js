/**
 * FinSight AI — Transaction Slice (Redux Toolkit)
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { transactionService } from "../services/transactionService"

export const fetchTransactions = createAsyncThunk(
  "transactions/fetchTransactions",
  async (params, { rejectWithValue }) => {
    try {
      const res = await transactionService.getTransactions(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to load transactions history." })
    }
  }
)

const transactionSlice = createSlice({
  name: "transactions",
  initialState: {
    items: [],
    count: 0,
    page: 1,
    totalPages: 1,
    loading: false,
    error: null,
  },
  reducers: {
    clearTransactionError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.results || []
        state.count = action.payload.count || 0
        state.page = action.payload.page || 1
        state.totalPages = action.payload.total_pages || 1
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearTransactionError } = transactionSlice.actions
export default transactionSlice.reducer
