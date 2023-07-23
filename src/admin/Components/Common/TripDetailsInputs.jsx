import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Controller, useWatch } from "react-hook-form";
import Select from "react-select";
import CustomConditionalSelector from "./CustomConditionalSelector";
import SelectOptionsVirtualized from "./SelectOptionsVirtualized";

const TripDetailsInputs = ({
  control = {},
  setValue = () => {},
  isFieldActive = () => false,
  toggleActiveField = () => {},
}) => {
  function useFlagEffect(flagName, setValueCallback) {
    const flag = useWatch({
      control,
      name: flagName,
    });

    useEffect(() => {
      if (/^(None|All)$/.test(flag)) {
        console.log(flag);
        setValueCallback([]);
      }
    }, [flag]);
  }

  useFlagEffect("airlineFlag", setValue.bind(null, "airlines"));
  useFlagEffect("originAirportFlag", setValue.bind(null, "originAirports"));
  useFlagEffect(
    "destinationAirportFlag",
    setValue.bind(null, "destinationAirports")
  );
  useFlagEffect("originCityFlag", setValue.bind(null, "originCities"));
  useFlagEffect(
    "destinationCityFlag",
    setValue.bind(null, "destinationCities")
  );
  useFlagEffect("originCountryFlag", setValue.bind(null, "originCountries"));
  useFlagEffect(
    "destinationCountryFlag",
    setValue.bind(null, "destinationCountries")
  );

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
    </div>
  );
};

export default TripDetailsInputs;
