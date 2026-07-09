import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const sendChatMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ message, hcp_id }, { rejectWithValue }) => {
    try {
      const response = await api.post('/chat', { message, hcp_id });
      return response.data;
    } catch (error) {
      const detail = error.response?.data?.detail;
      return rejectWithValue(
        typeof detail === 'string' ? detail : error.message || 'Failed to send chat message.'
      );
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [],
    extractedData: null,
    status: 'idle',
    error: null,
  },
  reducers: {
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    clearChat: (state) => {
      state.messages = [];
      state.extractedData = null;
      state.error = null;
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.messages.push({ sender: 'ai', text: action.payload.response });
        if (action.payload.extracted_data && Object.keys(action.payload.extracted_data).length > 0) {
          state.extractedData = action.payload.extracted_data;
        }
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
        state.messages.push({
          sender: 'ai',
          text: 'Sorry, I could not process your message. Please try again.',
        });
      });
  },
});

export const { addMessage, clearChat } = chatSlice.actions;
export default chatSlice.reducer;
