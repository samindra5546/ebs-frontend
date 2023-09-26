import React from "react";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";

const PasswordHideShow = ({ value, state, setState }) => {
  return (
    <>
      {Boolean(value) && (
        <div
          className="show-hide-password p-2"
          onClick={() => setState(!state)}
        >
          {state ? (
            <AiFillEye className="fs-3 text-primary" />
          ) : (
            <AiFillEyeInvisible className="fs-3 text-primary" />
          )}
        </div>
      )}
    </>
  );
};

export default PasswordHideShow;
