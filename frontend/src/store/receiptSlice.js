/**
 * FinSight AI — Receipt scanner slice
 */

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { receiptService } from "../services/receiptService"

export const fetchReceipts = createAsyncThunk(
  "receipts/fetchReceipts",
  async (_, { rejectWithValue }) => {
    try {
      const res = await receiptService.getReceipts()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to load receipts." })
    }
  },
)

export const uploadReceipt = createAsyncThunk(
  "receipts/uploadReceipt",
  async (file, { rejectWithValue }) => {
    try {
      const res = await receiptService.uploadReceipt(file)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to upload receipt." })
    }
  },
)

export const extractReceiptDetails = createAsyncThunk(
  "receipts/extractReceiptDetails",
  async (receiptId, { rejectWithValue }) => {
    try {
      const res = await receiptService.extractReceipt(receiptId)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to extract receipt details." })
    }
  },
)

export const updateReceiptDraft = createAsyncThunk(
  "receipts/updateReceiptDraft",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const res = await receiptService.updateReceipt(id, payload)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to update receipt draft." })
    }
  },
)

export const confirmReceipt = createAsyncThunk(
  "receipts/confirmReceipt",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const res = await receiptService.confirmReceipt(id, payload)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to confirm receipt." })
    }
  },
)

export const deleteReceipt = createAsyncThunk(
  "receipts/deleteReceipt",
  async (id, { rejectWithValue }) => {
    try {
      await receiptService.deleteReceipt(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to delete receipt." })
    }
  },
)

const receiptSlice = createSlice({
  name: "receipts",
  initialState: {
    items: [],
    loading: false,
    uploading: false,
    extractingId: null,
    confirmingId: null,
    deletingId: null,
    lastConfirmation: null,
    error: null,
  },
  reducers: {
    clearReceiptError: (state) => {
      state.error = null
    },
    clearReceiptConfirmation: (state) => {
      state.lastConfirmation = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReceipts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchReceipts.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload || []
      })
      .addCase(fetchReceipts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      .addCase(uploadReceipt.pending, (state) => {
        state.uploading = true
        state.error = null
      })
      .addCase(uploadReceipt.fulfilled, (state, action) => {
        state.uploading = false
        state.items = [action.payload, ...state.items]
      })
      .addCase(uploadReceipt.rejected, (state, action) => {
        state.uploading = false
        state.error = action.payload
      })

      .addCase(extractReceiptDetails.pending, (state, action) => {
        state.extractingId = action.meta.arg
        state.error = null
      })
      .addCase(extractReceiptDetails.fulfilled, (state, action) => {
        state.extractingId = null
        state.items = state.items.map((r) => (r.id === action.payload.id ? action.payload : r))
      })
      .addCase(extractReceiptDetails.rejected, (state, action) => {
        state.extractingId = null
        state.error = action.payload
      })

      .addCase(updateReceiptDraft.fulfilled, (state, action) => {
        state.items = state.items.map((r) => (r.id === action.payload.id ? action.payload : r))
      })
      .addCase(updateReceiptDraft.rejected, (state, action) => {
        state.error = action.payload
      })

      .addCase(confirmReceipt.pending, (state, action) => {
        state.confirmingId = action.meta.arg.id
        state.error = null
      })
      .addCase(confirmReceipt.fulfilled, (state, action) => {
        state.confirmingId = null
        const receipt = action.payload.receipt
        state.items = state.items.map((r) => (r.id === receipt.id ? receipt : r))
        state.lastConfirmation = action.payload
      })
      .addCase(confirmReceipt.rejected, (state, action) => {
        state.confirmingId = null
        state.error = action.payload
      })

      .addCase(deleteReceipt.pending, (state, action) => {
        state.deletingId = action.meta.arg
      })
      .addCase(deleteReceipt.fulfilled, (state, action) => {
        state.deletingId = null
        state.items = state.items.filter((r) => r.id !== action.payload)
      })
      .addCase(deleteReceipt.rejected, (state, action) => {
        state.deletingId = null
        state.error = action.payload
      })
  },
})

export const { clearReceiptError, clearReceiptConfirmation } = receiptSlice.actions
export default receiptSlice.reducer
