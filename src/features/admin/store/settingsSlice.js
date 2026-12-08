import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { adminApi } from "@/features/admin/api/adminApi";

const thunkError = (error) => error.message || "Something went wrong.";

export const fetchAdminSettings = createAsyncThunk(
  "adminSettings/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await adminApi.settings.get();
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

export const updateAdminSettings = createAsyncThunk(
  "adminSettings/update",
  async (payload, { rejectWithValue }) => {
    try {
      return await adminApi.settings.update(payload);
    } catch (error) {
      return rejectWithValue(thunkError(error));
    }
  },
);

const settingsSlice = createSlice({
  name: "adminSettings",
  initialState: {
    data: null,
    loading: false,
    saving: false,
    error: null,
  },
  reducers: {
    clearSettingsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchAdminSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateAdminSettings.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateAdminSettings.fulfilled, (state, action) => {
        state.saving = false;
        state.data = action.payload;
      })
      .addCase(updateAdminSettings.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { clearSettingsError } = settingsSlice.actions;
export const selectAdminSettings = (state) => state.adminSettings;
export default settingsSlice.reducer;
