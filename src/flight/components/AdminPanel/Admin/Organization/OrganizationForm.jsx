import React from "react";
import FormInputLabel from "../../../Common/FormComponents/FormInputLabel";
import TextInputController from "../../../Common/FormComponents/TextInputController";

const OrganizationForm = ({
  control = {},
  handleFormSubmit = () => {},
  formReset = () => {},
  isLoading = false,
  isUpdating = false,
}) => {
  return (
    <form
      className="form-valide"
      onSubmit={control?.handleSubmit(handleFormSubmit)}
    >
      <div className="row">
        <div className="col-xl-6">
          <div className="form-group mb-3 row">
            <div className="col-lg-4">
              <FormInputLabel
                required
                label="Organization Name"
                inputName="name"
              />
            </div>
            <div className="col-lg-6">
              <TextInputController
                control={control}
                name="name"
                placeholder="Enter organization name"
              />
            </div>
          </div>
          <div className="form-group mb-3 row gap-2">
            <div className="col-lg-8 ms-auto d-flex gap-1">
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
              {isUpdating && (
                <button
                  type="button"
                  onClick={() => formReset(false)}
                  className="btn btn-info"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => formReset()}
                className="btn btn-danger"
              >
                {isUpdating ? "Cancel" : "Reset"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default OrganizationForm;
