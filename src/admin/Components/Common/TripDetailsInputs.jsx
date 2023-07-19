import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Controller, useWatch } from "react-hook-form";
import Select from "react-select";
import CustomConditionalSelector from "./CustomConditionalSelector";
import SelectOptionsVirtualized from "./SelectOptionsVirtualized";

const TripDetailsInputs = ({
  control = {},
  submitLoading = false,
  reset = () => {},
  setValue = () => {},
  isFieldActive = () => false,
  toggleActiveField = () => {},
}) => {
  const updateId = useWatch({
    control,
    name: "id",
    defaultValue: null,
  });
  const watchFlags = useWatch({
    control,
    name: [
      "airlineFlag",
      "originAirportFlag",
      "destinationAirportFlag",
      "originCityFlag",
      "destinationCityFlag",
      "originCountryFlag",
      "destinationCountryFlag",
    ],
  });

  const fieldsForUpdateOnWatch = [
    "airlines",
    "originAirports",
    "destinationAirports",
    "originCities",
    "destinationCities",
    "originCountries",
    "destinationCountries",
  ];

  useEffect(() => {
    fieldsForUpdateOnWatch.forEach((field, index) => {
      if (!!watchFlags[index] && /None|All/i.test(watchFlags[index])) {
        setValue(field, []);
      }
    });
  }, [watchFlags]);

  const { data: { data: supplierOptions = [] } = {} } = useQuery([
    "/api/Supplier/DropdownForSuppliers",
  ]);

  const { data: { data: airlinesOptions = [] } = {} } = useQuery([
    "/api/Airline/DropdownForAirlines",
  ]);

  const { data: { data: tripTypeOptions = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForTripTypes",
  ]);

  const { data: { data: cabinClassesOptions = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCabinClasses",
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

  return (
    <div className="form-validation">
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
          defaultValue={[]}
          rules={{
            required: "Must select atleast one supplier",
          }}
          render={({ field, fieldState: { error } }) => (
            <div className="col-lg-8">
              <Select
                isMulti
                components={{ MenuList: SelectOptionsVirtualized }}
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
            name="airline-switch"
            id="airline-switch"
            checked={isFieldActive("airline-switch")}
            onChange={() => toggleActiveField("airline-switch")}
          />
          <label htmlFor="airline-switch" className="mb-1">
            Airlines
          </label>
        </div>
        <div className="col-lg-8">
          <CustomConditionalSelector
            options={airlinesOptions}
            control={control}
            flagFieldName="airlineFlag"
            listFieldName="airlines"
            isDisabled={!isFieldActive("airline-switch")}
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
            checked={isFieldActive("tripTypes-switch")}
            onChange={() => toggleActiveField("tripTypes-switch")}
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
                components={{ MenuList: SelectOptionsVirtualized }}
                isDisabled={!isFieldActive("tripTypes-switch")}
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
            checked={isFieldActive("cabinClasses-switch")}
            onChange={() => toggleActiveField("cabinClasses-switch")}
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
                components={{ MenuList: SelectOptionsVirtualized }}
                isDisabled={!isFieldActive("cabinClasses-switch")}
                inputId="val-cabin-class"
                options={cabinClassesOptions}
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
            checked={isFieldActive("airport-switch")}
            onChange={() => toggleActiveField("airport-switch")}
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
                isDisabled={!isFieldActive("airport-switch")}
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
                isDisabled={!isFieldActive("airport-switch")}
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
            checked={isFieldActive("city-switch")}
            onChange={() => toggleActiveField("city-switch")}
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
                isDisabled={!isFieldActive("city-switch")}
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
                isDisabled={!isFieldActive("city-switch")}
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
            checked={isFieldActive("country-switch")}
            onChange={() => toggleActiveField("country-switch")}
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
                isDisabled={!isFieldActive("country-switch")}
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
                isDisabled={!isFieldActive("country-switch")}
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
            <label className="col-lg-4 col-form-label" htmlFor="val-validFrom">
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
            {submitLoading ? "Loading..." : updateId ? "Update" : "Add"}
          </button>
          {!!updateId && (
            <button
              type="button"
              className="btn btn-info"
              onClick={() => reset(false)}
            >
              Reset
            </button>
          )}
          <button type="button" className="btn btn-danger" onClick={reset}>
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default TripDetailsInputs;
