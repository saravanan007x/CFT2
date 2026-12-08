import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import App from "@/app/App";
import { store } from "@/app/store";
import { CartPersistence } from "@/features/cart/CartPersistence";
import "./index.css";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <CartPersistence />
      <App />
    </Provider>
  </React.StrictMode>,
);
