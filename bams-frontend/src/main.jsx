import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@radix-ui/themes/styles.css";
import "./index.css";
import App from "./App.jsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { BrowserRouter } from "react-router-dom";
import { Theme } from "@radix-ui/themes";
import axios from "axios";
import { useAuthStore } from "./store/authStore";

// Global Axios interceptor to handle silent token refreshing upon 401 Unauthorized exceptions
let isRefreshing = false;
let failedQueue = [];

// This function will process all the queued up API requests with the new access token
// or reject them if an error occurred during the refresh process.
const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });
  failedQueue = []; // Reset the queue after processing all queued requests
};

// Global Axios Response Interceptor to handle 401 Unauthorized errors automatically, every API request go through this one.
axios.interceptors.response.use(
  (response) => response, // If response is successful, return it as is
  async (error) => {
    const originalRequest = error.config; // If API request fails, this function runs

    // Check if error status is 401 Unauthorized and request hasn't been retried yet
    if (
      error.response &&
      error.response.status === 401 &&
      !originalRequest._retry
    ) {
      // Avoid infinite refresh loops if the refresh endpoint itself returns 401
      if (
        originalRequest.url &&
        originalRequest.url.includes("/api/auth/refresh")
      ) {
        useAuthStore.getState().logout();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // If refresh is already in progress, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = `Bearer ${token}`;
            return axios(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      // Mark this request as retried to prevent infinite loops
      originalRequest._retry = true;
      isRefreshing = true;

      // Try to refresh the access token using the refresh endpoint
      const expiredToken = useAuthStore.getState().accessToken;
      if (!expiredToken) {
        useAuthStore.getState().logout();
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        const response = await axios.post(
          "http://localhost:8000/api/auth/refresh",
          {
            token: expiredToken,
          },
        );

        const { access_token, user } = response.data;

        // Safety check: if the user manually logged out while refresh was in-flight, do not log back in
        if (!useAuthStore.getState().accessToken) {
          isRefreshing = false;
          processQueue(new Error("User logged out during token refresh"), null);
          return Promise.reject(error);
        }

        // Save new token in the store and update cookie
        useAuthStore.getState().login(user, access_token);

        // Resume all queued up calls with the new access token
        processQueue(null, access_token);
        isRefreshing = false;

        // Re-attempt original request with the fresh token
        originalRequest.headers["Authorization"] = `Bearer ${access_token}`;
        return axios(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <GoogleOAuthProvider clientId={clientId}>
      <Theme>
        <App />
      </Theme>
    </GoogleOAuthProvider>
  </BrowserRouter>,
);
