import React from "react";
import ReactDOM from "react-dom/client";
//import './index.css';
import { Provider } from "react-redux";
import { store } from "./store/store";
import ThemeContext from "./context/ThemeContext";
import MainApp from "./MainApp";
import { QueryClientProvider } from "@tanstack/react-query";
import queryClient from "./admin/helper/queryClient";
import { ToastContainer } from "react-toastify";
import UserInfoProvider from "./context/UserInfoProvider";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <UserInfoProvider>
        <Provider store={store}>
          <ToastContainer autoClose={2000} />
          <ThemeContext>
            <MainApp />
          </ThemeContext>
        </Provider>
      </UserInfoProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
