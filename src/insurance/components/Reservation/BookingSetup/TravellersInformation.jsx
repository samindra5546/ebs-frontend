import React from "react";
import TextInputController from "../../../../flight/components/Common/FormComponents/TextInputController";
import FormInputLabel from "../../../../flight/components/Common/FormComponents/FormInputLabel";
import { convertToTitleCase } from "../../../../utilities/helperUtils";
import { useFieldArray } from "react-hook-form";
import DatePickerController from "../../../../flight/components/Common/FormComponents/DatePickerController";
import SelectInputController from "../../../../flight/components/Common/FormComponents/SelectInputController";

const TravellersInformation = ({ control }) => {
  const {
    fields: travellersInfo = [],
    append,
    remove,
  } = useFieldArray({
    control,
    name: "travellersInfo",
  });
  const formInputs = [
    {
      name: "name",
    },
    {
      name: "dateOfBirth",
      controller: DatePickerController,
    },
    {
      name: "nationality",
      controller: SelectInputController,
    },
    {
      name: "passportNumber",
    },
    {
      name: "passportExpiryDate",
      controller: DatePickerController,
    },
  ];

  return (
    <div>
      <div className="d-flex justify-content-between mb-2">
        <h4>Travellers Information</h4>
        <button
          className="btn btn-secondary"
          type="button"
          onClick={() => append({})}
        >
          + Segment
        </button>
      </div>
      {travellersInfo?.map((_, index) => {
        return (
          <div key={index} className="row">
            {index !== 0 && <hr className="mt-3" />}
            <div className="col-xl-12 d-flex justify-content-between align-items-center mb-3">
              <h6 className="m-0">
                <u>Segment {index + 1}:</u>
              </h6>{" "}
              <button
                className="btn btn-danger"
                type="button"
                disabled={travellersInfo?.length <= 1}
                onClick={() => remove(index)}
              >
                <i className="fa fa-trash"></i>
              </button>
            </div>

            {/* Form  */}
            {formInputs.map(
              ({
                name = " ",
                label = "",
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
                      inputName={`travellersInfo[${index}].${name}`}
                    />
                  </div>
                  <div className="col-lg-6">
                    <InputController
                      control={control}
                      name={`travellersInfo[${index}].${name}`}
                      {...inputProps}
                    />
                  </div>
                </div>
              ),
            )}
          </div>
        );
      })}
    </div>
  );
};

export default TravellersInformation;

