import React from "react";
import { ClipLoader } from "react-spinners";

const Loader = (loading) => {
  return (
    <div className="d-flex justify-content-center">
      <ClipLoader color="#9568FF" size={25} loading={loading} />
    </div>
  );
};

export default Loader;
