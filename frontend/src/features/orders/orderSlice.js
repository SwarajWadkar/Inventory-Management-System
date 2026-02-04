import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async ({ page = 1, limit = 10, status = '' }) => {
    const response = await api.get('/orders', {
      params: { page, limit, status }
    });
    return response.data;
  }
);

export const fetchOrderById = createAsyncThunk('orders/fetchOrderById', async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data.data;
});

export const createOrder = createAsyncThunk('orders/createOrder', async (orderData) => {
  const response = await api.post('/orders', orderData);
  return response.data.data;
});

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ id, status }) => {
    const response = await api.patch(`/orders/${id}/status`, { status });
    return response.data.data;
  }
);

export const cancelOrder = createAsyncThunk('orders/cancelOrder', async (id) => {
  const response = await api.patch(`/orders/${id}/cancel`);
  return response.data.data;
});

export const fetchOrderStats = createAsyncThunk('orders/fetchOrderStats', async () => {
  const response = await api.get('/orders/stats');
  return response.data.data;
});

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    items: [],
    currentOrder: null,
    stats: {},
    pagination: {},
    loading: false,
    error: null
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.currentOrder = action.payload;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const index = state.items.findIndex((order) => order._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const index = state.items.findIndex((order) => order._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(fetchOrderStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      });
  }
});

export const { clearError } = orderSlice.actions;
export default orderSlice.reducer;
