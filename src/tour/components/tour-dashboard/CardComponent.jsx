import React from "react";

export const CardComponent = ({ name, tourCount, hajjCount }) => {
  return (
    <div className="card p-4">
      <h3>{name}</h3>
      <div className="row">
        <div className="col-lg-5 mt-2">
          <h4 className="mb-0">Tour</h4>
          <h3 className="p-0">
            <u>{tourCount}</u>
          </h3>
        </div>

        <div className="col-lg-2">
          <hr width="1" size="50" />
        </div>

        <div className="col-lg-5 mt-2">
          <h4 className="mb-0">Hajj</h4>
          <h3 className="p-0">
            <u>{hajjCount}</u>
          </h3>
        </div>
      </div>
    </div>
  );
};
