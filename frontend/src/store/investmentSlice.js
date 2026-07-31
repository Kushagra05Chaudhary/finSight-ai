/**
 * FinSight AI — Investment & Net Worth Redux Slice
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import investmentService from '../services/investmentService'

export const fetchInvestments = createAsyncThunk(
  'investments/fetchInvestments',
  async (params, { rejectWithValue }) => {
    try {
      const res = await investmentService.getInvestments(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.response?.data || 'Failed to fetch investments.')
    }
  }
)

export const createInvestment = createAsyncThunk(
  'investments/createInvestment',
  async (data, { rejectWithValue, dispatch }) => {
    try {
      const res = await investmentService.createInvestment(data)
      // Refresh summary, allocation, performance, and net worth
      dispatch(fetchInvestmentSummary())
      dispatch(fetchAssetAllocation())
      dispatch(fetchPortfolioPerformance())
      dispatch(fetchNetWorth())
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.response?.data || 'Failed to create investment.')
    }
  }
)

export const updateInvestment = createAsyncThunk(
  'investments/updateInvestment',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const res = await investmentService.updateInvestment(id, data)
      dispatch(fetchInvestmentSummary())
      dispatch(fetchAssetAllocation())
      dispatch(fetchPortfolioPerformance())
      dispatch(fetchNetWorth())
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.response?.data || 'Failed to update investment.')
    }
  }
)

export const deleteInvestment = createAsyncThunk(
  'investments/deleteInvestment',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      await investmentService.deleteInvestment(id)
      dispatch(fetchInvestmentSummary())
      dispatch(fetchAssetAllocation())
      dispatch(fetchPortfolioPerformance())
      dispatch(fetchNetWorth())
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.response?.data || 'Failed to delete investment.')
    }
  }
)

export const fetchInvestmentSummary = createAsyncThunk(
  'investments/fetchInvestmentSummary',
  async (_, { rejectWithValue }) => {
    try {
      const res = await investmentService.getInvestmentSummary()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch investment summary.')
    }
  }
)

export const fetchAssetAllocation = createAsyncThunk(
  'investments/fetchAssetAllocation',
  async (_, { rejectWithValue }) => {
    try {
      const res = await investmentService.getAssetAllocation()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch asset allocation.')
    }
  }
)

export const fetchPortfolioPerformance = createAsyncThunk(
  'investments/fetchPortfolioPerformance',
  async (params, { rejectWithValue }) => {
    try {
      const res = await investmentService.getPortfolioPerformance(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch portfolio performance.')
    }
  }
)

export const fetchNetWorth = createAsyncThunk(
  'investments/fetchNetWorth',
  async (_, { rejectWithValue }) => {
    try {
      const res = await investmentService.getNetWorth()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch net worth data.')
    }
  }
)

const initialState = {
  items: [],
  count: 0,
  page: 1,
  pageSize: 20,
  totalPages: 1,
  summary: null,
  allocation: [],
  performance: [],
  netWorth: null,
  loading: false,
  actionLoading: false,
  error: null,
}

const investmentSlice = createSlice({
  name: 'investments',
  initialState,
  reducers: {
    clearInvestmentError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchInvestments
      .addCase(fetchInvestments.pending, (state) => {
        state.loading = true; state.error = null
      })
      .addCase(fetchInvestments.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.results || action.payload
        state.count = action.payload.count || action.payload.length || 0
        state.page = action.payload.page || 1
        state.pageSize = action.payload.page_size || 20
        state.totalPages = action.payload.total_pages || 1
      })
      .addCase(fetchInvestments.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // createInvestment
      .addCase(createInvestment.pending, (state) => {
        state.actionLoading = true; state.error = null
      })
      .addCase(createInvestment.fulfilled, (state, action) => {
        state.actionLoading = false
        state.items.unshift(action.payload)
      })
      .addCase(createInvestment.rejected, (state, action) => {
        state.actionLoading = false
        state.error = action.payload
      })

      // updateInvestment
      .addCase(updateInvestment.pending, (state) => {
        state.actionLoading = true; state.error = null
      })
      .addCase(updateInvestment.fulfilled, (state, action) => {
        state.actionLoading = false
        const idx = state.items.findIndex((i) => i.id === action.payload.id)
        if (idx !== -1) state.items[idx] = action.payload
      })
      .addCase(updateInvestment.rejected, (state, action) => {
        state.actionLoading = false
        state.error = action.payload
      })

      // deleteInvestment
      .addCase(deleteInvestment.pending, (state) => {
        state.actionLoading = true; state.error = null
      })
      .addCase(deleteInvestment.fulfilled, (state, action) => {
        state.actionLoading = false
        state.items = state.items.filter((i) => i.id !== action.payload)
      })
      .addCase(deleteInvestment.rejected, (state, action) => {
        state.actionLoading = false
        state.error = action.payload
      })

      // fetchInvestmentSummary
      .addCase(fetchInvestmentSummary.fulfilled, (state, action) => {
        state.summary = action.payload
      })

      // fetchAssetAllocation
      .addCase(fetchAssetAllocation.fulfilled, (state, action) => {
        state.allocation = action.payload
      })

      // fetchPortfolioPerformance
      .addCase(fetchPortfolioPerformance.fulfilled, (state, action) => {
        state.performance = action.payload
      })

      // fetchNetWorth
      .addCase(fetchNetWorth.fulfilled, (state, action) => {
        state.netWorth = action.payload
      })
  },
})

export const { clearInvestmentError } = investmentSlice.actions
export default investmentSlice.reducer
