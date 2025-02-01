import React from 'react';
import { AiFillEye, AiFillEyeInvisible } from 'react-icons/ai';

const PasswordHideShow = ({ value, state, setState }) => {
  return (
    <>
      {Boolean(value) && (
        <button className="show-hide-password p-2" type="button" onClick={() => setState(!state)}>
          <div>
            {state ? (
              <AiFillEye className="fs-3 text-primary" />
            ) : (
              <AiFillEyeInvisible className="fs-3 text-primary" />
            )}
          </div>
        </button>
      )}
    </>
  );
};

export default PasswordHideShow;
