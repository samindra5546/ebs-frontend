import React from "react";

const Final = ({ formData }) => {
  const { packageName, tourCode } = formData;
  return (
    <>
      <p>
        <strong>Package Name :</strong> {packageName}
      </p>
      <p>
        <strong>Tour Code :</strong> {tourCode}
      </p>
    </>
  );
};

export default Final;
