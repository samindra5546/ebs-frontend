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
  onUpdateCancel = () => {},
  onUpdateReset = () => {},
  isUpdating = false,
  isLoading = false,
  isSingleList = false,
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
        <div className={`form-group row ${isSingleList ? "col-xl-8" : ""}`}>
          {formInputs?.map(
            ({
              name = "",
              label = "",
              required = false,
              controller: InputController = TextInputController,
              inputProps = {},
            }) => (
              <div
                className={`col-xl-${
                  isSingleList ? "12" : "6"
                } form-group mb-3 row`}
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

        {/* to-do: seperate action buttons */}
        <div
          className={`form-group my-2 row ${isSingleList ? "col-xl-8" : ""}`}
        >
          <div className={`col-lg-${isSingleList ? "8" : "10"} ps-1 ms-auto`}>
            {!isUpdating ? (
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? `Saving...` : "Save"}
              </button>
            ) : (
              <button type="submit" className="btn btn-primary">
                {isLoading ? `Updating...` : "Update"}
              </button>
            )}
            {!!isUpdating && (
              <button
                type="button"
                onClick={() => onUpdateReset()}
                className="btn btn-info ms-2"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isUpdating) onUpdateCancel();
                control?._reset(null);
              }}
              className="btn btn-danger ms-2"
            >
              {isUpdating ? "Cancel" : "Reset"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SimpleFormBuilder;
