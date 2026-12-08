import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { adminApi } from "@/features/admin/api/adminApi";

const thunkError = (error) => error.message || "Something went wrong.";

export const fetchAdminCustomers = createAsyncThunk(
  "adminCustomers/fetch",
  async (params, { rejectWithValue }) => {
    try {
      return await adminApi.customers.list(params);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const fetchAdminCustomer = createAsyncThunk(
  "adminCustomers/fetchOne",
  async (id, { rejectWithValue }) => {
    try {
      return await adminApi.customers.get(id);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

const customersSlice = createSlice({
  name: "adminCustomers",
  initialState: {
    items: [],
    meta: { currentPage: 1, perPage: 8, total: 0, lastPage: 1 },
    filters: { search: "", page: 1, perPage: 8 },
    selected: null,
    loading: false,
    selectedLoading: false,
    error: null,
  },
  reducers: {
    setCustomerFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
      if (action.payload.page === undefined) state.filters.page = 1;
    },
    clearSelectedCustomer(state) {
      state.selected = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminCustomers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.meta = action.payload.meta;
      })
      .addCase(fetchAdminCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminCustomer.pending, (state) => {
        state.selectedLoading = true;
      })
      .addCase(fetchAdminCustomer.fulfilled, (state, action) => {
        state.selectedLoading = false;
        state.selected = action.payload;
      })
      .addCase(fetchAdminCustomer.rejected, (state, action) => {
        state.selectedLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setCustomerFilters, clearSelectedCustomer } = customersSlice.actions;
export const selectAdminCustomers = (state) => state.adminCustomers;
export default customersSlice.reducer;
