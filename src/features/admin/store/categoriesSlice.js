import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { adminApi } from "@/features/admin/api/adminApi";

const thunkError = (error) => error.message || "Something went wrong.";

export const fetchAdminCategories = createAsyncThunk(
  "adminCategories/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await adminApi.categories.list();
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const createAdminCategory = createAsyncThunk(
  "adminCategories/create",
  async (payload, { rejectWithValue }) => {
    try {
      return await adminApi.categories.create(payload);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const updateAdminCategory = createAsyncThunk(
  "adminCategories/update",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await adminApi.categories.update(id, payload);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const deleteAdminCategory = createAsyncThunk(
  "adminCategories/delete",
  async (id, { rejectWithValue }) => {
    try {
      return await adminApi.categories.remove(id);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

const categoriesSlice = createSlice({
  name: "adminCategories",
  initialState: {
    items: [],
    loading: false,
    saving: false,
    error: null,
  },
  reducers: {
    clearCategoriesError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAdminCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAdminCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createAdminCategory.fulfilled, (state, action) => {
        state.saving = false;
        state.items.push(action.payload);
      })
      .addCase(createAdminCategory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateAdminCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateAdminCategory.fulfilled, (state, action) => {
        state.saving = false;
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(updateAdminCategory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteAdminCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(deleteAdminCategory.fulfilled, (state, action) => {
        state.saving = false;
        state.items = state.items.filter((item) => item.id !== action.payload.id);
      })
      .addCase(deleteAdminCategory.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { clearCategoriesError } = categoriesSlice.actions;
export const selectAdminCategories = (state) => state.adminCategories;
export default categoriesSlice.reducer;
