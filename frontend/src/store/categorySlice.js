/**
 * FinSight AI — Category Slice (Redux Toolkit)
 */

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { categoryService } from "../services/categoryService"

export const fetchCategories = createAsyncThunk(
  "categories/fetchCategories",
  async (params, { rejectWithValue }) => {
    try {
      const res = await categoryService.getCategories(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to load categories." })
    }
  }
)

export const createCategory = createAsyncThunk(
  "categories/createCategory",
  async (data, { rejectWithValue }) => {
    try {
      const res = await categoryService.createCategory(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to create category." })
    }
  }
)

export const updateCategory = createAsyncThunk(
  "categories/updateCategory",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await categoryService.updateCategory(id, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to update category." })
    }
  }
)

export const deleteCategory = createAsyncThunk(
  "categories/deleteCategory",
  async (id, { rejectWithValue }) => {
    try {
      await categoryService.deleteCategory(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to delete category." })
    }
  }
)

const categorySlice = createSlice({
  name: "categories",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearCategoryError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      .addCase(createCategory.fulfilled, (state, action) => {
        state.items.push(action.payload)
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload)
      })
  },
})

export const { clearCategoryError } = categorySlice.actions
export default categorySlice.reducer
