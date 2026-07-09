import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchHistory = createAsyncThunk(
  'interaction/fetchHistory',
  async (hcp_id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/history/${hcp_id}`);
      return response.data;
    } catch (error) {
      const detail = error.response?.data?.detail;
      return rejectWithValue(
        typeof detail === 'string' ? detail : error.message || 'Failed to fetch history.'
      );
    }
  }
);

export const saveInteraction = createAsyncThunk(
  'interaction/save',
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post('/interactions', data);
      return response.data;
    } catch (error) {
      const detail = error.response?.data?.detail;
      return rejectWithValue(
        typeof detail === 'string' ? detail : error.message || 'Failed to save interaction.'
      );
    }
  }
);

const interactionSlice = createSlice({
  name: 'interaction',
  initialState: {
    history: [],
    status: 'idle',
    error: null,
  },
  reducers: {
    resetInteractionStatus: (state) => {
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHistory.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.history = action.payload;
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
        state.history = [];
      })
      .addCase(saveInteraction.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(saveInteraction.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.history.push(action.payload);
      })
      .addCase(saveInteraction.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      });
  },
});

export const { resetInteractionStatus } = interactionSlice.actions;
export default interactionSlice.reducer;
