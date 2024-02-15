import React from 'react';
import { ClipLoader } from 'react-spinners';

const Loader = ({ size = 25 }) => {
  return (
    <div className="d-flex justify-content-center align-items-center">
      <ClipLoader color="#9568FF" size={size} loading={true} />
    </div>
  );
};

export default Loader;
