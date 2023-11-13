import React from "react";
import TextInputController from "../../../../flight/components/Common/FormComponents/TextInputController";
import FormInputLabel from "../../../../flight/components/Common/FormComponents/FormInputLabel";
import { convertToTitleCase } from "../../../../utilities/helperUtils";

const BookingCustomerInfo = ({ control }) => {
  const formInputs = [
    {
      name: "customerName",
    },
    {
      name: "phoneNumber",
    },
    {
      name: "customerEmailAddress",
      inputProps: {
        type: "email",
      },
    },
  ];
  return (
    <div className="from-group row">
      <h4>Booking Customer Info</h4>
      {formInputs.map(
        ({
          name = " ",
          label = "",
          required = false,
          controller: InputController = TextInputController,
          inputProps = {},
        }) => (
          <div
            className="col-xl-6
                 form-group mb-3 row"
            key={name}
          >
            <div className="col-lg-4">
              <FormInputLabel
                label={label || convertToTitleCase(name)}
                inputName={name}
                required={required}
              />
            </div>
            <div className="col-lg-6">
              <InputController control={control} name={name} {...inputProps} />
            </div>
          </div>
        ),
      )}
    </div>
  );
};

export default BookingCustomerInfo;

