import React from "react";
import { Button } from "react-bootstrap";

const Final = ({ formData, prevStep }) => {
  const { packageName, tourCode } = formData;
  return (
    <>
      <p>
        <strong>Package Name :</strong> {packageName}
      </p>
      <p>
        <strong>Tour Code :</strong> {tourCode}
      </p>

      <Button variant="secondary" onClick={prevStep}>
        Previous
      </Button>
    </>
  );
};

export default Final;
