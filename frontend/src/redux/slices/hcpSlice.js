import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchHCPs = createAsyncThunk('hcp/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/hcp');
    return response.data;
  } catch (error) {
    const detail = error.response?.data?.detail;
    return rejectWithValue(
      typeof detail === 'string' ? detail : error.message || 'Failed to fetch HCPs.'
    );
  }
});

const hcpSlice = createSlice({
  name: 'hcp',
  initialState: {
    list: [],
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHCPs.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchHCPs.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchHCPs.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
        state.list = [];
      });
  },
});

export default hcpSlice.reducer;
