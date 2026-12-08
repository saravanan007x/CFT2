import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "adminUi",
  initialState: {
    sidebarOpen: false,
    toasts: [],
  },
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    closeSidebar(state) {
      state.sidebarOpen = false;
    },
    pushToast: {
      reducer(state, action) {
        state.toasts.push(action.payload);
      },
      prepare({ message, type = "success" }) {
        return {
          payload: {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            message,
            type,
          },
        };
      },
    },
    removeToast(state, action) {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    },
  },
});

export const { toggleSidebar, closeSidebar, pushToast, removeToast } = uiSlice.actions;
export const selectAdminUi = (state) => state.adminUi;
export default uiSlice.reducer;
