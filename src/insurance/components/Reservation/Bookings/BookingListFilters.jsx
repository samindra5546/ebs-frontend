import React from "react";
import { useForm } from "react-hook-form";
import DatePickerController from "../../../../flight/components/Common/FormComponents/DatePickerController";
import SelectInputController from "../../../../flight/components/Common/FormComponents/SelectInputController";
import TextInputController from "../../../../flight/components/Common/FormComponents/TextInputController";
import { convertToTitleCase } from "../../../../utilities/helperUtils";

const BookingListFilters = () => {
  const { control, reset, handleSubmit } = useForm();
  const searchFields = [
    {
      name: "visaPackageName",
      controller: SelectInputController,
    },
    {
      name: "country",
      controller: SelectInputController,
    },
    {
      name: "visaMode",
      controller: SelectInputController,
    },
    {
      name: "bookingCustomerName",
    },
    {
      name: "requestDateRange",
      controller: DatePickerController,
    },
  ];

  return (
    <div>
      <div className="form-validation">
        <form className="form-valide" onSubmit={handleSubmit(console.log)}>
          <div className="form-group row">
            {searchFields?.map(
              ({
                name = "",
                label = "",
                controller: InputController = TextInputController,
                inputProps = {},
              }) => (
                <div className={"form-group mb-3 col-xl-3"} key={name}>
                  <div>
                    <label className="fs-5" htmlFor={`input-${name}`}>
                      {`${label || convertToTitleCase(name)}:`}
                    </label>
                  </div>
                  <div>
                    <InputController
                      control={control}
                      name={name}
                      {...inputProps}
                    />
                  </div>
                </div>
              ),
            )}
          </div>

          <div className="form-group my-2">
            <button
              type="submit"
              className="btn btn-primary"
              //   disabled={isLoading}
            >
              Filter
            </button>
            <button
              type="button"
              onClick={() => reset()}
              className="btn btn-danger ms-2"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingListFilters;
