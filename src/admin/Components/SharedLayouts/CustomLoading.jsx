import React from "react";
import { HashLoader } from "react-spinners";

const CustomLoading = (loading) => {
  return (
    <div className="container-fluid vh-100 d-flex justify-content-center align-items-center ">
      <HashLoader color="#36d7b7" size={40} loading={loading} />
    </div>
  );
};

export default CustomLoading;
