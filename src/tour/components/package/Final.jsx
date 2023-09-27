import React from "react";
import { Button } from "react-bootstrap";

const Final = ({ formData, prevStep }) => {
  const { packageName, packageCode } = formData;
  return (
    <>
      <p>
        <strong>Package Name :</strong> {packageName}
      </p>
      <p>
        <strong>Package Code :</strong> {packageCode}
      </p>

      <Button variant="secondary" onClick={prevStep}>
        Previous
      </Button>
    </>
  );
};

export default Final;
