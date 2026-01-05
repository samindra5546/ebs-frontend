import React from 'react';
import { ClipLoader } from 'react-spinners';
import { accentColorCode } from '../../../utilities/colorCode';

const Loader = ({ size = 25 }) => {
  return (
    <div className="d-flex justify-content-center align-items-center">
      <ClipLoader color={accentColorCode} size={size} loading={true} />
    </div>
  );
};

export default Loader;
