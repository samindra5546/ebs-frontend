import { QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import "react-bootstrap/dist/react-bootstrap";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { ToastContainer } from "react-toastify";
import App from "./App";
import queryClient from "./admin/helper/queryClient";
import ThemeContext from "./context/ThemeContext";
import UserProvider from "./context/UserProvider";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <ThemeContext>
          <UserProvider>
            <App />
            <ToastContainer autoClose={2000} />
          </UserProvider>
        </ThemeContext>
      </HelmetProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
