import React from "react";

const Final = ({ formData }) => {
  const { packageName, tourCode, age, email } = formData;
  return (
    <>
      <p>
        <strong>Package Name :</strong> {packageName}{" "}
      </p>
      <p>
        <strong>Tour Code :</strong> {tourCode}{" "}
      </p>
      <p>
        <strong>Age :</strong> {age}{" "}
      </p>
      <p>
        <strong>Email :</strong> {email}{" "}
      </p>
    </>
  );
};

export default Final;
