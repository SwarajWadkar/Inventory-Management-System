import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ page = 1, limit = 10, search = '', category = '' }) => {
    const response = await api.get('/products', {
      params: { page, limit, search, category }
    });
    return response.data;
  }
);

export const fetchProductById = createAsyncThunk('products/fetchProductById', async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data.data;
});

export const createProduct = createAsyncThunk('products/createProduct', async (productData) => {
  const response = await api.post('/products', productData);
  return response.data.data;
});

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, data }) => {
    const response = await api.put(`/products/${id}`, data);
    return response.data.data;
  }
);

export const deleteProduct = createAsyncThunk('products/deleteProduct', async (id) => {
  await api.delete(`/products/${id}`);
  return id;
});

export const fetchLowStockProducts = createAsyncThunk('products/fetchLowStockProducts', async () => {
  const response = await api.get('/products/low-stock');
  return response.data.data;
});

export const fetchCategories = createAsyncThunk('products/fetchCategories', async () => {
  const response = await api.get('/products/categories');
  return response.data.data;
});

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    currentProduct: null,
    lowStockProducts: [],
    categories: [],
    pagination: {},
    loading: false,
    error: null
  },
  reducers: {
    updateProductStock: (state, action) => {
      const { productId, quantity } = action.payload;
      const product = state.items.find((p) => p._id === productId);
      if (product) {
        product.quantity = quantity;
      }
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchLowStockProducts.fulfilled, (state, action) => {
        state.lowStockProducts = action.payload;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p._id !== action.payload);
      });
  }
});

export const { updateProductStock, clearError } = productSlice.actions;
export default productSlice.reducer;
