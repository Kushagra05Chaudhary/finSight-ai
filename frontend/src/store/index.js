/**
 * FinSight AI — Redux Store Configuration
 */

import { configureStore } from "@reduxjs/toolkit"
import authReducer from "./authSlice"
import categoryReducer from "./categorySlice"
import incomeReducer from "./incomeSlice"
import expenseReducer from "./expenseSlice"
import transactionReducer from "./transactionSlice"
import reportReducer from "./reportSlice"
import budgetReducer from "./budgetSlice"
import goalReducer from "./goalSlice"
import billReducer from "./billSlice"
import investmentReducer from "./investmentSlice"

export const store = configureStore({
  reducer: {
    auth: authReducer,
    categories: categoryReducer,
    income: incomeReducer,
    expenses: expenseReducer,
    transactions: transactionReducer,
    reports: reportReducer,
    budgets: budgetReducer,
    goals: goalReducer,
    bills: billReducer,
    investments: investmentReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "auth/updateProfile/pending",
          "auth/updateProfile/fulfilled",
          "expenses/createExpense/pending",
          "expenses/createExpense/fulfilled",
          "expenses/updateExpense/pending",
          "expenses/updateExpense/fulfilled",
        ],
      },
    }),
})

export default store
