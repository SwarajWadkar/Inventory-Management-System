import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchActivityLogs = createAsyncThunk(
  'activity/fetchActivityLogs',
  async ({ page = 1, limit = 20, action = '' }) => {
    const response = await api.get('/activity', {
      params: { page, limit, action }
    });
    return response.data;
  }
);

export const fetchRecentActivity = createAsyncThunk('activity/fetchRecentActivity', async () => {
  const response = await api.get('/activity/recent');
  return response.data.data;
});

const activitySlice = createSlice({
  name: 'activity',
  initialState: {
    logs: [],
    recentLogs: [],
    pagination: {},
    loading: false,
    error: null
  },
  reducers: {
    addActivityLog: (state, action) => {
      state.recentLogs.unshift(action.payload);
      if (state.recentLogs.length > 10) {
        state.recentLogs.pop();
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivityLogs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchActivityLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.logs = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchActivityLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchRecentActivity.fulfilled, (state, action) => {
        state.recentLogs = action.payload;
      });
  }
});

export const { addActivityLog } = activitySlice.actions;
export default activitySlice.reducer;
