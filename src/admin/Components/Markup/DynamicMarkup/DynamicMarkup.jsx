import React, { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import TripDetailsInputs from "../../Common/TripDetailsInputs";
import TripDetailsRemarksStatus from "../../Common/TripDetailsRemarksStatus";
import PageTitle from "../../SharedLayouts/PageTitle";
import DynamicMarkupInputExtras from "./DynamicMarkupInputExtras";

const DynamicMarkup = () => {
  const [searchParam, setSearchParam] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);
  const [bookingRestrictionUpdateId, setBookingRestrictionUpdateId] =
    useState(null);

  // page and size for pagination
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const [activeFields, setActiveFields] = useState({});

  const isFieldActive = (fieldName) => {
    return !!activeFields[fieldName];
  };

  const toggleActiveField = (fieldName, value = null) => {
    setActiveFields((prev) => ({
      ...prev,
      [fieldName]: value ? value : !activeFields[fieldName],
    }));
  };

  const { control, handleSubmit, reset, setValue, setFocus } = useForm();
  return (
    <div>
      <PageTitle motherMenu="Supplier Management" activeMenu="Dynamic Markup" />
      <div className="card">
        <div ref={inputFormRef} />
        <div className="card-header">
          <h4 className="card-title">Add Dynamic Markup</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(console.log)}>
            <div className="form-validation">
              {/* Name */}
              <div className="form-group mb-3 row">
                <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                  <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                    Dynamic Markup Name
                  </label>
                </div>
                <Controller
                  control={control}
                  name="name"
                  defaultValue={""}
                  rules={{
                    required: {
                      value: true,
                      message: "Dynamic Markup Name is required",
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <div className="col-lg-8">
                      <input
                        className="form-control"
                        id="val-name"
                        name="val-name"
                        placeholder="Enter Dynamic Markup Name"
                        {...field}
                      />
                      {error && (
                        <p className="text-danger m-0">{error?.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <TripDetailsInputs
                control={control}
                // reset={handleReset}
                setValue={setValue}
                toggleActiveField={toggleActiveField}
                isFieldActive={isFieldActive}
              />

              <hr />
              <DynamicMarkupInputExtras control={control} />

              <TripDetailsRemarksStatus control={control} />

              {/* actions */}
              <div className="form-group mb-3 row gap-2">
                {/* <div className="col-lg-10 ms-auto d-flex gap-1">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      restrictionSubmissionLoading || restrictionUpdateLoading
                    }
                  >
                    {restrictionSubmissionLoading || restrictionUpdateLoading
                      ? "Loading..."
                      : bookingRestrictionForUpdate?.id
                      ? "Update"
                      : "Add"}
                  </button>
                  {!!bookingRestrictionForUpdate?.id && (
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() =>
                        handleReset(
                          bookingRestrictionForUpdate?.id ? false : true
                        )
                      }
                    >
                      Reset
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleReset(true)}
                  >
                    {bookingRestrictionForUpdate?.id ? "Cancel" : "Reset"}
                  </button>
                </div> */}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DynamicMarkup;
