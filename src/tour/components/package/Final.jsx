import React from "react";

const Final = ({ formData }) => {
  const { firstName, lastName, age, email } = formData;
  return (
    <>
      <p>
        <strong>First Name :</strong> {firstName}{" "}
      </p>
      <p>
        <strong>Last Name :</strong> {lastName}{" "}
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
