import React from "react";
import ReactDOM from "react-dom/client";
//import './index.css';
import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store/store";
import ThemeContext from "./context/ThemeContext";
import OTADashboard from "./admin/Pages/Dashboard/OTADashboard";
import MainApp from "./MainApp";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      {/* <BrowserRouter basename="/">
        <ThemeContext>
          <App />
        </ThemeContext>
      </BrowserRouter> */}
      <ThemeContext>
        <MainApp />
      </ThemeContext>
    </Provider>
  </React.StrictMode>
);
