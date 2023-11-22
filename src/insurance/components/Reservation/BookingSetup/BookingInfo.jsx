import React from "react";
import FormInputLabel from "../../../../flight/components/Common/FormComponents/FormInputLabel";
import { convertToTitleCase } from "../../../../utilities/helperUtils";
import TextInputController from "../../../../flight/components/Common/FormComponents/TextInputController";
import SelectInputController from "../../../../flight/components/Common/FormComponents/SelectInputController";
import DatePickerController from "../../../../flight/components/Common/FormComponents/DatePickerController";
import TextAreaInputController from "../../../../flight/components/Common/FormComponents/TextAreaInputController";

const BookingInfo = ({ control }) => {
  const formInputs = [
    {
      name: "requestId",
    },
    {
      name: "destinationCountry",
      controller: SelectInputController,
    },
    {
      name: "journeyDate",
      controller: DatePickerController,
    },
    {
      name: "returnDate",
      controller: DatePickerController,
    },
    {
      name: "numberOfTravellers",
    },
    {
      name: "supplierName",
    },
    {
      name: "supplierDescription",
      controller: TextAreaInputController,
    },
  ];

  return (
    <div className={"form-group row"}>
      {formInputs.map(
        ({
          name = " ",
          label = "",
          required = false,
          controller: InputCotroller = TextInputController,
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
              <InputCotroller control={control} name={name} {...inputProps} />
            </div>
          </div>
        ),
      )}
    </div>
  );
};

export default BookingInfo;

