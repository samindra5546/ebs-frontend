import React, { useContext, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ThemeContext } from "../../../context/ThemeContext";

const OTADashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { changeBackground } = useContext(ThemeContext);
  useEffect(() => {
    changeBackground({ value: "dark", label: "Dark" });
  }, [location.pathname, changeBackground]);

  return <div>Hello</div>;
};

export default OTADashboard;
