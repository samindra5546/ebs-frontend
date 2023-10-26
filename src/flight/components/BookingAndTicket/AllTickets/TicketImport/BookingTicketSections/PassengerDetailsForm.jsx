import React from "react";
import { useFieldArray } from "react-hook-form";
import FormInputLabel from "../../../../Common/FormComponents/FormInputLabel";
import TextInputController from "../../../../Common/FormComponents/TextInputController";

const PassengerDetailsForm = ({ control = {} }) => {
  const { fields: passengerDetails = [] } = useFieldArray({
    control,
    name: "passengerDetails",
    exact: true,
  });

  return (
    <div>
      {passengerDetails?.map((passenger, index) => (
        <div key={passenger?.bookingPassengerId} className="row">
          {index !== 0 && <hr className="mt-3" />}
          <div className="col-xl-12">
            <h5>
              <u>Passenger {index + 1}:</u>
            </h5>
          </div>
          <div className="col-xl-6 form-group mb-2 row ">
            <div className="col-lg-4">
              <FormInputLabel
                label="Name"
                inputName={`passengerDetails[${index}].passengerName`}
              />
            </div>
            <div className="col-lg-6">
              <TextInputController
                readOnly
                control={control}
                name={`passengerDetails[${index}].passengerName`}
              />
            </div>
          </div>
          <div className="col-xl-6 form-group mb-2 row ">
            <div className="col-lg-4">
              <FormInputLabel
                label="Type"
                inputName={`passengerDetails[${index}].passengerType`}
              />
            </div>
            <div className="col-lg-6">
              <TextInputController
                control={control}
                name={`passengerDetails[${index}].passengerType`}
              />
            </div>
          </div>
          <div className="col-xl-6 form-group mb-2 row ">
            <div className="col-lg-4">
              <FormInputLabel
                label="Phone"
                inputName={`passengerDetails[${index}].phone`}
              />
            </div>
            <div className="col-lg-6">
              <TextInputController
                control={control}
                name={`passengerDetails[${index}].phone`}
              />
            </div>
          </div>
          <div className="col-xl-6 form-group mb-2 row ">
            <div className="col-lg-4">
              <FormInputLabel
                label="Email"
                inputName={`passengerDetails[${index}].email`}
              />
            </div>
            <div className="col-lg-6">
              <TextInputController
                control={control}
                name={`passengerDetails[${index}].email`}
              />
            </div>
          </div>
          <div className="col-xl-6 form-group mb-2 row ">
            <div className="col-lg-4">
              <FormInputLabel
                label="e-Ticket Number"
                inputName={`passengerDetails[${index}].eTicketNumber`}
              />
            </div>
            <div className="col-lg-6">
              <TextInputController
                control={control}
                name={`passengerDetails[${index}].eTicketNumber`}
              />
            </div>
          </div>
          <div className="col-xl-6 form-group mb-2 row ">
            <div className="col-lg-4">
              <FormInputLabel
                label="Ticket Issue Date"
                inputName={`passengerDetails[${index}].ticketIssueDate`}
              />
            </div>
            <div className="col-lg-6">
              <TextInputController
                control={control}
                name={`passengerDetails[${index}].ticketIssueDate`}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PassengerDetailsForm;
