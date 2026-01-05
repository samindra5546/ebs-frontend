import React from 'react';
import { FadeLoader } from 'react-spinners';
import { accentColorCode } from '../../../utilities/colorCode';

const CustomLoader = () => {
  return (
    <div className="container-fluid vh-100 d-flex justify-content-center align-items-center ">
      <FadeLoader color={accentColorCode} size={30} loading={true} />
    </div>
  );
};

export default CustomLoader;
