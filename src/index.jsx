import { QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import "react-bootstrap/dist/react-bootstrap";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App";
import ConfigurationProvider from "./context/ConfigurationProvider";
import ThemeContext from "./context/ThemeContext";
import UserProvider from "./context/UserProvider";
import flightQueryClient from "./flight/helpers/flightQueryClient";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <QueryClientProvider client={flightQueryClient}>
      <HelmetProvider>
        <ConfigurationProvider>
          <ThemeContext>
            <UserProvider>
              <App />
            </UserProvider>
          </ThemeContext>
        </ConfigurationProvider>
      </HelmetProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
