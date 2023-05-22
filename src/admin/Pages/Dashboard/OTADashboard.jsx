import React from "react";
import useUser from "../../../hooks/useUser";

const OTADashboard = () => {
  const { user_data } = useUser();
  console.log(user_data);
  return <div>Hello</div>;
};

export default OTADashboard;
