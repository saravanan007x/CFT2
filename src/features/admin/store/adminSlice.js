import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { adminApi } from "@/features/admin/api/adminApi";
import { clearSession, getStoredUser, getToken, setSession } from "@/features/admin/api/token";

export const loginAdmin = createAsyncThunk(
  "admin/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      return await adminApi.auth.login(email, password);
    } catch (error) {
      return rejectWithValue(error.message || "Unable to sign in.");
    }
  },
);

const token = getToken();
const storedUser = getStoredUser();

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    user: storedUser,
    token,
    isAuthenticated: Boolean(token),
    loading: false,
    error: null,
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      clearSession();
    },
    clearAdminError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        setSession(action.payload);
      })
      .addCase(loginAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Unable to sign in.";
      });
  },
});

export const { logout, clearAdminError } = adminSlice.actions;
export const selectAdmin = (state) => state.admin;
export default adminSlice.reducer;
