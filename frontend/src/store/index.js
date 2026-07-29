/**
 * FinSight AI — Redux Store
 */

import { configureStore } from '@reduxjs/toolkit'
import authReducer        from './authSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these for file/blob payloads (avatar upload)
        ignoredActions: ['auth/updateProfile/pending', 'auth/updateProfile/fulfilled'],
      },
    }),
})

export default store
