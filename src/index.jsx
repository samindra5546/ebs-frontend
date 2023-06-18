import React from "react";
import ReactDOM from "react-dom/client";
//import './index.css';
import { QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import App from "./App";
import queryClient from "./admin/helper/queryClient";
import ThemeContext from "./context/ThemeContext";
import UserProvider from "./context/UserProvider";
import "react-bootstrap/dist/react-bootstrap";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <ToastContainer autoClose={2000} />
        <ThemeContext>
          <App />
        </ThemeContext>
      </UserProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
