import React from "react";
import { HashLoader } from "react-spinners";

const CustomLoading = () => {
  return (
    <div className="container-fluid vh-100 d-flex justify-content-center align-items-center ">
      <HashLoader color="#9568ff" size={40} loading={true} />
    </div>
  );
};

export default CustomLoading;
