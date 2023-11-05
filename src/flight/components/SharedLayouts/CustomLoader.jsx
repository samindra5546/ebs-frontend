import React from "react";
import { FadeLoader } from "react-spinners";

const CustomLoader = () => {
  return (
    <div className="container-fluid vh-100 d-flex justify-content-center align-items-center ">
      <FadeLoader color="#9568ff" size={30} loading={true} />
    </div>
  );
};

export default CustomLoader;
