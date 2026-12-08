import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { adminApi } from "@/features/admin/api/adminApi";

const thunkError = (error) => error.message || "Something went wrong.";

export const fetchAdminOrders = createAsyncThunk(
  "adminOrders/fetch",
  async (params, { rejectWithValue }) => {
    try {
      return await adminApi.orders.list(params);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const fetchAdminOrder = createAsyncThunk(
  "adminOrders/fetchOne",
  async (id, { rejectWithValue }) => {
    try {
      return await adminApi.orders.get(id);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const updateAdminOrderStatus = createAsyncThunk(
  "adminOrders/updateStatus",
  async ({ id, status, note }, { rejectWithValue }) => {
    try {
      return await adminApi.orders.updateStatus(id, status, note);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const updateAdminOrderNotes = createAsyncThunk(
  "adminOrders/updateNotes",
  async ({ id, internalNotes }, { rejectWithValue }) => {
    try {
      return await adminApi.orders.updateNotes(id, internalNotes);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

const ordersSlice = createSlice({
  name: "adminOrders",
  initialState: {
    items: [],
    meta: { currentPage: 1, perPage: 8, total: 0, lastPage: 1 },
    filters: { search: "", status: "", page: 1, perPage: 8 },
    selected: null,
    loading: false,
    selectedLoading: false,
    saving: false,
    error: null,
  },
  reducers: {
    setOrderFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
      if (action.payload.page === undefined) state.filters.page = 1;
    },
    clearSelectedOrder(state) {
      state.selected = null;
    },
    clearOrdersError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.meta = action.payload.meta;
      })
      .addCase(fetchAdminOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminOrder.pending, (state) => {
        state.selectedLoading = true;
        state.error = null;
      })
      .addCase(fetchAdminOrder.fulfilled, (state, action) => {
        state.selectedLoading = false;
        state.selected = action.payload;
      })
      .addCase(fetchAdminOrder.rejected, (state, action) => {
        state.selectedLoading = false;
        state.error = action.payload;
      })
      .addCase(updateAdminOrderStatus.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateAdminOrderStatus.fulfilled, (state, action) => {
        state.saving = false;
        state.selected = action.payload;
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(updateAdminOrderStatus.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateAdminOrderNotes.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateAdminOrderNotes.fulfilled, (state, action) => {
        state.saving = false;
        state.selected = action.payload;
      })
      .addCase(updateAdminOrderNotes.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { setOrderFilters, clearSelectedOrder, clearOrdersError } =
  ordersSlice.actions;
export const selectAdminOrders = (state) => state.adminOrders;
export default ordersSlice.reducer;
