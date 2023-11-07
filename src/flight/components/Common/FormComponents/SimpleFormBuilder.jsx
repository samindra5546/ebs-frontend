import React from "react";
import { convertToTitleCase } from "../../../../utilities/helperUtils";
import FormInputLabel from "./FormInputLabel";
import TextInputController from "./TextInputController";

/**
 * Form Input Object Details:
 * {
 *  name: string - input property name
 *  label: string - input label
 *  controller: React Component - input controller
 *  props: object - input controller props
 * }
 */

const SimpleFormBuilder = ({
  control = {},
  formInputs = [],
  onFormSubmit = console.log,
}) => {
  if (!control?.handleSubmit) {
    return (
      <div className="alert alert-warning" role="alert">
        Form <strong>control</strong> prop is not valid!
      </div>
    );
  }

  return (
    <div className="form-validation">
      <form
        className="form-valide"
        onSubmit={control?.handleSubmit(onFormSubmit)}
      >
        <div className="form-group row">
          {formInputs?.map(
            ({
              name = "",
              label = "",
              required = false,
              controller: InputController = TextInputController,
              inputProps = {},
            }) => (
              <div className="col-xl-6 form-group mb-3 row" key={name}>
                <div className="col-lg-4">
                  <FormInputLabel
                    label={label || convertToTitleCase(name)}
                    inputName={name}
                    required={required}
                  />
                </div>
                <div className="col-lg-6">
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

        <div className="form-group my-2 row gap-2">
          <div className="col-lg-10 ms-auto d-flex gap-1">
            <button
              type="submit"
              className="btn btn-primary"
              //   disabled={isLoading}
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => control?._reset()}
              className="btn btn-danger"
            >
              Reset
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SimpleFormBuilder;
