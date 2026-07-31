/**
 * FinSight AI — AI Advisor slice
 */

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { aiService } from "../services/aiService"

export const fetchAIInsights = createAsyncThunk(
  "ai/fetchInsights",
  async (_, { rejectWithValue }) => {
    try {
      const res = await aiService.getInsights()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to load AI insights." })
    }
  },
)

export const fetchAIChats = createAsyncThunk(
  "ai/fetchChats",
  async (_, { rejectWithValue }) => {
    try {
      const res = await aiService.getChats()
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to load chat history." })
    }
  },
)

export const askAIQuestion = createAsyncThunk(
  "ai/askQuestion",
  async (question, { rejectWithValue }) => {
    try {
      const res = await aiService.askQuestion(question)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to get AI response." })
    }
  },
)

export const deleteAIChat = createAsyncThunk(
  "ai/deleteChat",
  async (chatId, { rejectWithValue }) => {
    try {
      await aiService.deleteChat(chatId)
      return chatId
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to delete chat." })
    }
  },
)

const aiSlice = createSlice({
  name: "ai",
  initialState: {
    insights: null,
    chats: [],
    loadingInsights: false,
    loadingChats: false,
    asking: false,
    deletingChatId: null,
    error: null,
  },
  reducers: {
    clearAIError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAIInsights.pending, (state) => {
        state.loadingInsights = true
        state.error = null
      })
      .addCase(fetchAIInsights.fulfilled, (state, action) => {
        state.loadingInsights = false
        state.insights = action.payload
      })
      .addCase(fetchAIInsights.rejected, (state, action) => {
        state.loadingInsights = false
        state.error = action.payload
      })

      .addCase(fetchAIChats.pending, (state) => {
        state.loadingChats = true
        state.error = null
      })
      .addCase(fetchAIChats.fulfilled, (state, action) => {
        state.loadingChats = false
        state.chats = action.payload || []
      })
      .addCase(fetchAIChats.rejected, (state, action) => {
        state.loadingChats = false
        state.error = action.payload
      })

      .addCase(askAIQuestion.pending, (state) => {
        state.asking = true
        state.error = null
      })
      .addCase(askAIQuestion.fulfilled, (state, action) => {
        state.asking = false
        state.chats = [action.payload, ...state.chats]
      })
      .addCase(askAIQuestion.rejected, (state, action) => {
        state.asking = false
        state.error = action.payload
      })

      .addCase(deleteAIChat.pending, (state, action) => {
        state.deletingChatId = action.meta.arg
      })
      .addCase(deleteAIChat.fulfilled, (state, action) => {
        state.deletingChatId = null
        state.chats = state.chats.filter((chat) => chat.id !== action.payload)
      })
      .addCase(deleteAIChat.rejected, (state, action) => {
        state.deletingChatId = null
        state.error = action.payload
      })
  },
})

export const { clearAIError } = aiSlice.actions
export default aiSlice.reducer
