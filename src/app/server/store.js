import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "../../api/apiSlice";
import { featureReducers } from "../../feature";

// Safe persistence loader
export const loadState = () => {
  try {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return undefined;
    const data = localStorage.getItem("appState");
    if (!data) return undefined;
    return JSON.parse(data);
  } catch {
    return undefined;
  }
};

// Safe persistence saver
export const saveState = (state) => {
  try {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return;
    if (state?.cart) {
      localStorage.setItem("appState", JSON.stringify({ cart: state.cart }));
    }
  } catch {
    // Ignore localStorage write errors
  }
};

export const createStore = (preloadedState) => configureStore({
  reducer: {
    ...featureReducers,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(apiSlice.middleware),
  preloadedState: preloadedState !== undefined ? preloadedState : loadState(),
  devTools: import.meta.env?.DEV,
});

export const store = createStore();

// Debounced persistence (browser-only)
if (typeof window !== "undefined") {
  let timeout;
  store.subscribe(() => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      saveState(store.getState());
    }, 300);
  });
}

export default store;
