import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { billService } from '../services/billService'

export const fetchBills = createAsyncThunk('bills/fetch', async (params, { rejectWithValue }) => { try { return (await billService.list(params)).data } catch (e) { return rejectWithValue(e.response?.data || { message: 'Could not load bills.' }) } })
export const saveBill = createAsyncThunk('bills/save', async ({ id, data }, { rejectWithValue }) => { try { return id ? (await billService.update(id, data)).data : (await billService.create(data)).data } catch (e) { return rejectWithValue(e.response?.data || { message: 'Could not save bill.' }) } })
export const payBill = createAsyncThunk('bills/pay', async ({ id, data }, { rejectWithValue }) => { try { return (await billService.pay(id, data)).data } catch (e) { return rejectWithValue(e.response?.data || { message: 'Could not mark bill as paid.' }) } })
export const deleteBill = createAsyncThunk('bills/delete', async (id, { rejectWithValue }) => { try { await billService.remove(id); return id } catch (e) { return rejectWithValue(e.response?.data || { message: 'Could not delete bill.' }) } })

const slice = createSlice({ name: 'bills', initialState: { items: [], loading: false, error: null }, reducers: {}, extraReducers: (b) => b
  .addCase(fetchBills.pending, (s) => { s.loading = true; s.error = null })
  .addCase(fetchBills.fulfilled, (s, a) => { s.loading = false; s.items = a.payload })
  .addCase(fetchBills.rejected, (s, a) => { s.loading = false; s.error = a.payload })
})
export default slice.reducer
