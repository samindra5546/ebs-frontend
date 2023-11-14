import React from "react";

const FormFieldClear = ({ reset, setState, dispatch }) => {
  return (
    <>
      <div
        className=""
        onClick={() => {
          setState(1);
          dispatch({
            type: "SET_SPLIT_SIZE",
            payload: {
              splitSize: 1,
            },
          });
          reset();
          tableReset();
        }}
      >
        <button className="btn btn-danger">Reset</button>
      </div>
    </>
  );
};

export default FormFieldClear;
