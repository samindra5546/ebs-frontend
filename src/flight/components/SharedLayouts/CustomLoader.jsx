import React from 'react';
import { FadeLoader } from 'react-spinners';

const CustomLoader = () => {
  return (
    <div className="container-fluid vh-100 d-flex justify-content-center align-items-center ">
      <FadeLoader color={'var(--secondary)'} size={30} loading={true} />
    </div>
  );
};

export default CustomLoader;
