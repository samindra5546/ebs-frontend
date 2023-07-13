import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Select from "react-select";
import CustomConditionalSelector from "./CustomConditionalSelector";

const TripDetailsInputs = ({
  submitCallback = () => null,
  submitLoading = false,
}) => {
  const [activeFields, setActiveFields] = useState({});
  const { control, handleSubmit, reset } = useForm();

  const { data: { data: supplierOptions = [] } = {} } = useQuery([
    "/api/Supplier/DropdownForSuppliers",
  ]);

  const { data: { data: airlinesOptions = [] } = {} } = useQuery([
    "/api/Airline/DropdownForAirlines",
  ]);

  const { data: { data: tripTypeOptions = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForTripTypes",
  ]);

  const { data: { data: airportOptions = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForAirports",
  ]);

  const { data: { data: cityOptions = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCities",
  ]);

  const { data: { data: countryOptions = [] } = {} } = useQuery([
    "/api/Country/DropdownForCountries",
  ]);

  const isFieldActive = (fieldName) => {
    return !!activeFields[fieldName];
  };

  const toggleActiveField = (fieldName) => {
    setActiveFields((prev) => ({
      ...prev,
      [fieldName]: !activeFields[fieldName],
    }));
  };

  const sanitizeObject = (obj) => {
    for (let key in obj) {
      if (typeof obj[key] === "object" && obj[key] !== null) {
        if (Array.isArray(obj[key])) {
          obj[key] = obj[key]
            .map(({ id }) => ({
              id,
            }))
            .filter(Boolean);
        } else {
          sanitizeObject(obj[key]);
        }
      }
    }
    return obj;
  };

  const handleFormSubmit = (data) => {
    // submitCallback(sanitizeObject(data));
    console.log(sanitizeObject(data));
  };

  return (
    <div className="form-validation">
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        {/* Name */}
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
              Restriction Name
            </label>
          </div>
          <Controller
            control={control}
            name="name"
            defaultValue={""}
            rules={{
              required: {
                value: true,
                message: "This field is required",
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <div className="col-lg-8">
                <input
                  className="form-control"
                  id="val-name"
                  name="val-name"
                  placeholder="Enter Restriction Name"
                  {...field}
                />
                {error && <p className="text-danger m-0">{error?.message}</p>}
              </div>
            )}
          />
        </div>

        {/* suppliers */}
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <label htmlFor="val-supplier" className="mb-1 ms-4 ps-1">
              Supplier
            </label>
          </div>
          <Controller
            control={control}
            name="suppliers"
            rules={{
              required: "Must select atleast one supplier",
            }}
            render={({ field, fieldState: { error } }) => (
              <div className="col-lg-8">
                <Select
                  isMulti
                  inputId="val-supplier"
                  options={supplierOptions}
                  getOptionLabel={(option) => option?.name}
                  getOptionValue={(option) => option?.id}
                  classNamePrefix="select"
                  placeholder="Select Suppliers"
                  style={{
                    lineHeight: "40px",
                    color: "#7e7e7e",
                    paddingLeft: " 15px",
                  }}
                  {...field}
                />
                {error && <p className="text-danger m-0">{error?.message}</p>}
              </div>
            )}
          />
        </div>

        {/* airlines */}
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="airlines-switch"
              id="airlines-switch"
              value={isFieldActive("airlines-switch")}
              onChange={() => toggleActiveField("airlines-switch")}
            />
            <label htmlFor="airlines-switch" className="mb-1">
              Airlines
            </label>
          </div>
          <div className="col-lg-8">
            <CustomConditionalSelector
              options={airlinesOptions}
              control={control}
              flagFieldName="airlineFlag"
              listFieldName="airlines"
              isDisabled={!isFieldActive("airlines-switch")}
            />
          </div>
        </div>

        {/* trip types */}
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="trip-type-switch"
              id="trip-type-switch"
              value={isFieldActive("trip-type-switch")}
              onChange={() => toggleActiveField("trip-type-switch")}
            />
            <label htmlFor="trip-type-switch" className="mb-1">
              Trip Type
            </label>
          </div>
          <div className="col-lg-8">
            <Controller
              control={control}
              name="tripTypes"
              defaultValue={[]}
              render={({ field }) => (
                <Select
                  isMulti
                  isDisabled={!isFieldActive("trip-type-switch")}
                  inputId="val-trip-type"
                  options={tripTypeOptions}
                  getOptionLabel={(option) => option?.name}
                  getOptionValue={(option) => option?.id}
                  classNamePrefix="select"
                  placeholder="Select Trip Type"
                  style={{
                    lineHeight: "40px",
                    color: "#7e7e7e",
                    paddingLeft: " 15px",
                  }}
                  {...field}
                />
              )}
            />
          </div>
        </div>

        {/* cabin class */}
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="cabin-class-switch"
              id="cabin-class-switch"
              value={isFieldActive("cabin-class-switch")}
              onChange={() => toggleActiveField("cabin-class-switch")}
            />
            <label htmlFor="cabin-class-switch" className="mb-1">
              Cabin Class
            </label>
          </div>
          <div className="col-lg-8">
            <Controller
              control={control}
              name="cabinClasses"
              defaultValue={[]}
              render={({ field }) => (
                <Select
                  isMulti
                  isDisabled={!isFieldActive("cabin-class-switch")}
                  inputId="val-cabin-class"
                  options={tripTypeOptions}
                  getOptionLabel={(option) => option?.name}
                  getOptionValue={(option) => option?.id}
                  classNamePrefix="select"
                  placeholder="Select Cabin Class"
                  style={{
                    lineHeight: "40px",
                    color: "#7e7e7e",
                    paddingLeft: " 15px",
                  }}
                  {...field}
                />
              )}
            />
          </div>
        </div>

        {/* Origin Airport - Destination Airport  */}
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="airport-origin-destination-switch"
              id="airport-origin-destination-switch"
              value={isFieldActive("airport-origin-destination-switch")}
              onChange={() =>
                toggleActiveField("airport-origin-destination-switch")
              }
            />
            <label htmlFor="airport-origin-destination-switch" className="mb-1">
              Origin Airport - Destination Airport
            </label>
          </div>
          <div className="col-lg-8">
            <div className="mb-1 row">
              <div className="col-lg-1  col-form-label ">
                <label htmlFor="">From</label>
              </div>
              <div className="col-lg-11">
                <CustomConditionalSelector
                  options={airportOptions}
                  control={control}
                  flagFieldName="originAirportFlag"
                  listFieldName="originAirports"
                  isDisabled={
                    !isFieldActive("airport-origin-destination-switch")
                  }
                />
              </div>
            </div>
            <div className="row">
              <div className="col-lg-1  col-form-label ">
                <label htmlFor="">To</label>
              </div>
              <div className="col-lg-11">
                <CustomConditionalSelector
                  options={airportOptions}
                  control={control}
                  flagFieldName="destinationAirportFlag"
                  listFieldName="destinationAirports"
                  isDisabled={
                    !isFieldActive("airport-origin-destination-switch")
                  }
                />
              </div>
            </div>
          </div>
        </div>

        {/* Origin City - Destination City  */}
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="city-origin-destination-switch"
              id="city-origin-destination-switch"
              value={isFieldActive("city-origin-destination-switch")}
              onChange={() =>
                toggleActiveField("city-origin-destination-switch")
              }
            />
            <label htmlFor="city-origin-destination-switch" className="mb-1">
              Origin City - Destination City
            </label>
          </div>
          <div className="col-lg-8">
            <div className="mb-1 row">
              <div className="col-lg-1  col-form-label ">
                <label htmlFor="">From</label>
              </div>
              <div className="col-lg-11">
                <CustomConditionalSelector
                  options={cityOptions}
                  control={control}
                  flagFieldName="originCityFlag"
                  listFieldName="originCities"
                  isDisabled={!isFieldActive("city-origin-destination-switch")}
                />
              </div>
            </div>
            <div className="row">
              <div className="col-lg-1  col-form-label ">
                <label htmlFor="">To</label>
              </div>
              <div className="col-lg-11">
                <CustomConditionalSelector
                  options={cityOptions}
                  control={control}
                  flagFieldName="destinationCityFlag"
                  listFieldName="destinationCities"
                  isDisabled={!isFieldActive("city-origin-destination-switch")}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Origin Country - Destination Country  */}
        <div className="form-group mb-3 row">
          <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="country-origin-destination-switch"
              id="country-origin-destination-switch"
              value={isFieldActive("country-origin-destination-switch")}
              onChange={() =>
                toggleActiveField("country-origin-destination-switch")
              }
            />
            <label htmlFor="country-origin-destination-switch" className="mb-1">
              Origin Country - Destination Country
            </label>
          </div>
          <div className="col-lg-8">
            <div className="mb-1 row">
              <div className="col-lg-1  col-form-label ">
                <label htmlFor="">From</label>
              </div>
              <div className="col-lg-11">
                <CustomConditionalSelector
                  options={countryOptions}
                  control={control}
                  flagFieldName="originCountryFlag"
                  listFieldName="originCountries"
                  isDisabled={
                    !isFieldActive("country-origin-destination-switch")
                  }
                />
              </div>
            </div>
            <div className="row">
              <div className="col-lg-1  col-form-label ">
                <label htmlFor="">To</label>
              </div>
              <div className="col-lg-11">
                <CustomConditionalSelector
                  options={countryOptions}
                  control={control}
                  flagFieldName="destinationCountryFlag"
                  listFieldName="destinationCountries"
                  isDisabled={
                    !isFieldActive("country-origin-destination-switch")
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <hr />

        <div className="row">
          <div className="col-lg-6">
            <div className="form-group mb-3 row">
              <div className="col-lg-4 col-form-label d-flex gap-2 align-items-start">
                <label htmlFor="remarks-switch" className="mb-1 ms-4 ps-1">
                  Remarks
                </label>
              </div>
              <div className="col-lg-8">
                <Controller
                  control={control}
                  name="remarks"
                  defaultValue={""}
                  render={({ field }) => (
                    <textarea
                      className="form-txtarea form-control no-resize"
                      id="val-remarks"
                      name="val-remarks"
                      rows="6"
                      placeholder="Enter remarks"
                      {...field}
                    />
                  )}
                />
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label
                className="col-lg-4 col-form-label"
                htmlFor="val-validFrom"
              >
                Valid From
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-6">
                <Controller
                  control={control}
                  name="validFrom"
                  defaultValue={new Date().toISOString().slice(0, 16)}
                  render={({ field }) => (
                    <input
                      id="val-validFrom"
                      type="datetime-local"
                      className="form-control"
                      {...field}
                    />
                  )}
                />
              </div>
            </div>

            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="val-validTo">
                Valid To
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-6">
                <Controller
                  control={control}
                  name="validTo"
                  defaultValue={new Date().toISOString().slice(0, 16)}
                  render={({ field }) => (
                    <input
                      id="val-validTo"
                      type="datetime-local"
                      className="form-control"
                      {...field}
                    />
                  )}
                />
              </div>
            </div>

            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="isActive">
                Status
              </label>
              <div className="col-lg-6">
                <div className="form-check form-switch">
                  <Controller
                    control={control}
                    name="isActive"
                    defaultValue={true}
                    render={({ field }) => (
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="isActive"
                        checked={field.value}
                        {...field}
                      />
                    )}
                  />
                  <label className="form-check-label" htmlFor="isActive">
                    Is Active
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* actions */}
        <div className="form-group mb-3 row gap-2">
          <div className="col-lg-10 ms-auto d-flex gap-1">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitLoading}
            >
              {submitLoading ? "Loading..." : "Submit"}
            </button>
            <button type="button" className="btn btn-danger" onClick={reset}>
              Reset
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default TripDetailsInputs;
