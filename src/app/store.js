import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "@/features/cart/cartSlice";
import adminReducer from "@/features/admin/store/adminSlice";
import productsReducer from "@/features/admin/store/productsSlice";
import ordersReducer from "@/features/admin/store/ordersSlice";
import customersReducer from "@/features/admin/store/customersSlice";
import categoriesReducer from "@/features/admin/store/categoriesSlice";
import settingsReducer from "@/features/admin/store/settingsSlice";
import uiReducer from "@/features/admin/store/uiSlice";

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    admin: adminReducer,
    adminProducts: productsReducer,
    adminOrders: ordersReducer,
    adminCustomers: customersReducer,
    adminCategories: categoriesReducer,
    adminSettings: settingsReducer,
    adminUi: uiReducer,
  },
});
