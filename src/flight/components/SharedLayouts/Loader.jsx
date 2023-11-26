import React from 'react';
import { ClipLoader } from 'react-spinners';

const Loader = () => {
  return (
    <div className="d-flex justify-content-center align-items-center">
      <ClipLoader color="#9568FF" size={25} loading={true} />
    </div>
  );
};

export default Loader;
