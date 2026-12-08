import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { adminApi } from "@/features/admin/api/adminApi";

const thunkError = (error) => error.message || "Something went wrong.";

export const fetchAdminProducts = createAsyncThunk(
  "adminProducts/fetch",
  async (params, { rejectWithValue }) => {
    try {
      return await adminApi.products.list(params);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const fetchAdminProduct = createAsyncThunk(
  "adminProducts/fetchOne",
  async (id, { rejectWithValue }) => {
    try {
      return await adminApi.products.get(id);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const createAdminProduct = createAsyncThunk(
  "adminProducts/create",
  async (payload, { rejectWithValue }) => {
    try {
      return await adminApi.products.create(payload);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const updateAdminProduct = createAsyncThunk(
  "adminProducts/update",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await adminApi.products.update(id, payload);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const deleteAdminProduct = createAsyncThunk(
  "adminProducts/delete",
  async (id, { rejectWithValue }) => {
    try {
      return await adminApi.products.remove(id);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const updateAdminStock = createAsyncThunk(
  "adminProducts/updateStock",
  async ({ id, stock }, { rejectWithValue }) => {
    try {
      return await adminApi.products.updateStock(id, stock);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

const initialState = {
  items: [],
  meta: { currentPage: 1, perPage: 8, total: 0, lastPage: 1 },
  filters: {
    search: "",
    category: "",
    status: "",
    stock: "",
    sort: "newest",
    page: 1,
    perPage: 8,
  },
  selected: null,
  loading: false,
  selectedLoading: false,
  saving: false,
  deleting: false,
  error: null,
};

const productsSlice = createSlice({
  name: "adminProducts",
  initialState,
  reducers: {
    setProductFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
      if (action.payload.page === undefined) state.filters.page = 1;
    },
    clearSelectedProduct(state) {
      state.selected = null;
    },
    clearProductsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.meta = action.payload.meta;
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminProduct.pending, (state) => {
        state.selectedLoading = true;
        state.error = null;
      })
      .addCase(fetchAdminProduct.fulfilled, (state, action) => {
        state.selectedLoading = false;
        state.selected = action.payload;
      })
      .addCase(fetchAdminProduct.rejected, (state, action) => {
        state.selectedLoading = false;
        state.error = action.payload;
      })
      .addCase(createAdminProduct.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createAdminProduct.fulfilled, (state, action) => {
        state.saving = false;
        state.items.unshift(action.payload);
        state.meta.total += 1;
      })
      .addCase(createAdminProduct.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateAdminProduct.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateAdminProduct.fulfilled, (state, action) => {
        state.saving = false;
        state.selected = action.payload;
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(updateAdminProduct.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteAdminProduct.pending, (state) => {
        state.deleting = true;
        state.error = null;
      })
      .addCase(deleteAdminProduct.fulfilled, (state, action) => {
        state.deleting = false;
        state.items = state.items.filter((item) => item.id !== action.payload.id);
        state.meta.total = Math.max(0, state.meta.total - 1);
      })
      .addCase(deleteAdminProduct.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload;
      })
      .addCase(updateAdminStock.fulfilled, (state, action) => {
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
        if (state.selected?.id === action.payload.id) state.selected = action.payload;
      })
      .addCase(updateAdminStock.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { setProductFilters, clearSelectedProduct, clearProductsError } =
  productsSlice.actions;
export const selectAdminProducts = (state) => state.adminProducts;
export default productsSlice.reducer;
