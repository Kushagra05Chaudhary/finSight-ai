/**
 * FinSight AI — Report & Dashboard Slice (Redux Toolkit)
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { reportService } from "../services/reportService"

export const fetchDashboardSummary = createAsyncThunk(
  "reports/fetchDashboardSummary",
  async (params, { rejectWithValue }) => {
    try {
      const res = await reportService.getDashboardSummary(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to load dashboard summary." })
    }
  }
)

export const fetchReportsData = createAsyncThunk(
  "reports/fetchReportsData",
  async (params, { rejectWithValue }) => {
    try {
      const [breakdown, cashFlow, trend, comparison] = await Promise.all([
        reportService.getExpenseBreakdown(params),
        reportService.getCashFlow(params),
        reportService.getIncomeExpenseTrend(params),
        reportService.getCategoryComparison(params),
      ])
      return {
        expenseBreakdown: breakdown.data,
        cashFlow: cashFlow.data,
        trend: trend.data,
        categoryComparison: comparison.data,
      }
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to load analytics data." })
    }
  }
)

const reportSlice = createSlice({
  name: "reports",
  initialState: {
    summary: null,
    expenseBreakdown: [],
    cashFlow: [],
    trend: [],
    categoryComparison: [],
    loadingSummary: false,
    loadingAnalytics: false,
    error: null,
  },
  reducers: {
    clearReportError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardSummary.pending, (state) => {
        state.loadingSummary = true
        state.error = null
      })
      .addCase(fetchDashboardSummary.fulfilled, (state, action) => {
        state.loadingSummary = false
        state.summary = action.payload
      })
      .addCase(fetchDashboardSummary.rejected, (state, action) => {
        state.loadingSummary = false
        state.error = action.payload
      })

      .addCase(fetchReportsData.pending, (state) => {
        state.loadingAnalytics = true
        state.error = null
      })
      .addCase(fetchReportsData.fulfilled, (state, action) => {
        state.loadingAnalytics = false
        state.expenseBreakdown = action.payload.expenseBreakdown
        state.cashFlow = action.payload.cashFlow
        state.trend = action.payload.trend
        state.categoryComparison = action.payload.categoryComparison
      })
      .addCase(fetchReportsData.rejected, (state, action) => {
        state.loadingAnalytics = false
        state.error = action.payload
      })
  },
})

export const { clearReportError } = reportSlice.actions
export default reportSlice.reducer
