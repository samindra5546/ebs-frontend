import { useQuery } from "@tanstack/react-query";
import MultiRbdController from "./DynamicSelection/MultiRbdController";
import MultiSelectController from "./TripDetailsInputs/MultiSelectController";
import MultiSelectControllerWithFlag from "./TripDetailsInputs/MultiSelectControllerWithFlag";

const TripDetailsInputs = ({
  control = {},
  isFieldActive = () => false,
  toggleActiveField = () => {},
  defaultFlagType = "None",
  loadTripTypeAndCabinOptions = false,
}) => {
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
          <label
            htmlFor="val-supplier"
            className={`mb-1 ${
              !loadTripTypeAndCabinOptions ? "ms-4 ps-1" : ""
            }`}
          >
            Supplier
            <span className="text-danger">&nbsp;*</span>
          </label>
        </div>
        <div className="col-lg-8">
          <MultiSelectController
            control={control}
            listFieldName="suppliers"
            listOptions={supplierOptions}
          />
        </div>
      </div>

      {/* trip types */}
      <div className="form-group mb-3 row">
        <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
          {!loadTripTypeAndCabinOptions && (
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="trip-type-switch"
              id="trip-type-switch"
              disabled={loadTripTypeAndCabinOptions}
              checked={
                isFieldActive("tripTypes-switch") || loadTripTypeAndCabinOptions
              }
              onChange={() => toggleActiveField("tripTypes-switch")}
            />
          )}
          <label htmlFor="trip-type-switch" className={`mb-1`}>
            Trip Type
            {loadTripTypeAndCabinOptions && (
              <span className="text-danger">&nbsp;*</span>
            )}
          </label>
        </div>
        <div className="col-lg-8">
          <MultiSelectController
            control={control}
            listFieldName="tripTypes"
            listOptions={tripTypeOptions}
            isActive={
              isFieldActive("tripTypes-switch") || loadTripTypeAndCabinOptions
            }
          />
        </div>
      </div>

      {/* cabin class */}
      <div className="form-group mb-3 row">
        <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
          {!loadTripTypeAndCabinOptions && (
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="cabin-class-switch"
              id="cabin-class-switch"
              checked={
                isFieldActive("cabinClasses-switch") ||
                loadTripTypeAndCabinOptions
              }
              onChange={() => toggleActiveField("cabinClasses-switch")}
            />
          )}
          <label htmlFor="cabin-class-switch" className={`mb-1`}>
            Cabin Class
            {loadTripTypeAndCabinOptions && (
              <span className="text-danger">&nbsp;*</span>
            )}
          </label>
        </div>
        <div className="col-lg-8">
          <MultiSelectController
            control={control}
            listFieldName="cabinClasses"
            listOptions={cabinClassesOptions}
            isActive={
              isFieldActive("cabinClasses-switch") ||
              loadTripTypeAndCabinOptions
            }
          />
        </div>
      </div>

      {/* rbd class */}
      <div className="form-group mb-3 row">
        <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
          {!loadTripTypeAndCabinOptions && (
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="bookingRestrictionRBDs-switch"
              id="bookingRestrictionRBDs-switch"
              checked={
                isFieldActive("bookingRestrictionRBDs-switch") ||
                loadTripTypeAndCabinOptions
              }
              onChange={() =>
                toggleActiveField("bookingRestrictionRBDs-switch")
              }
            />
          )}
          <label htmlFor="bookingRestrictionRBDs-switch" className={`mb-1`}>
            RBDs
          </label>
        </div>
        <div className="col-lg-8">
          <MultiRbdController
            control={control}
            listFieldName="bookingRestrictionRBDs"
            isActive={
              isFieldActive("bookingRestrictionRBDs-switch") ||
              loadTripTypeAndCabinOptions
            }
          />
        </div>
      </div>

      {/* airlines */}
      <div className="form-group mb-3 row">
        <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
          {!loadTripTypeAndCabinOptions && (
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="airlines-switch"
              id="airlines-switch"
              checked={isFieldActive("airlines-switch")}
              onChange={() => toggleActiveField("airlines-switch")}
            />
          )}
          <label htmlFor="airlines-switch" className="mb-1">
            Airlines
          </label>
        </div>
        <div className="col-lg-8">
          <MultiSelectControllerWithFlag
            control={control}
            flagFieldName="airlineFlag"
            defaultFlagFieldValue="None"
            listFieldName="airlines"
            defaultFlagType={defaultFlagType}
            listOptions={airlinesOptions}
            isActive={isFieldActive("airlines-switch")}
          />
        </div>
      </div>

      {/* Origin Airport - Destination Airport  */}
      <div className="form-group mb-3 row">
        <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
          {!loadTripTypeAndCabinOptions && (
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="airport-origin-destination-switch"
              id="airport-origin-destination-switch"
              checked={isFieldActive("airport-switch")}
              onChange={() => toggleActiveField("airport-switch")}
            />
          )}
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
              <MultiSelectControllerWithFlag
                control={control}
                flagFieldName="originAirportFlag"
                listFieldName="originAirports"
                defaultFlagType={defaultFlagType}
                listOptions={airportOptions}
                isActive={isFieldActive("airport-switch")}
              />
            </div>
          </div>
          <div className="row">
            <div className="col-lg-1  col-form-label ">
              <label htmlFor="">To</label>
            </div>
            <div className="col-lg-11">
              <MultiSelectControllerWithFlag
                control={control}
                flagFieldName="destinationAirportFlag"
                listFieldName="destinationAirports"
                defaultFlagType={defaultFlagType}
                listOptions={airportOptions}
                isActive={isFieldActive("airport-switch")}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Origin City - Destination City  */}
      <div className="form-group mb-3 row">
        <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
          {!loadTripTypeAndCabinOptions && (
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="city-origin-destination-switch"
              id="city-origin-destination-switch"
              checked={isFieldActive("city-switch")}
              onChange={() => toggleActiveField("city-switch")}
            />
          )}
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
              <MultiSelectControllerWithFlag
                control={control}
                flagFieldName="originCityFlag"
                listFieldName="originCities"
                defaultFlagType={defaultFlagType}
                listOptions={cityOptions}
                isActive={isFieldActive("city-switch")}
              />
            </div>
          </div>
          <div className="row">
            <div className="col-lg-1  col-form-label ">
              <label htmlFor="">To</label>
            </div>
            <div className="col-lg-11">
              <MultiSelectControllerWithFlag
                control={control}
                flagFieldName="destinationCityFlag"
                listFieldName="destinationCities"
                defaultFlagType={defaultFlagType}
                listOptions={cityOptions}
                isActive={isFieldActive("city-switch")}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Origin Country - Destination Country  */}
      <div className="form-group mb-3 row">
        <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
          {!loadTripTypeAndCabinOptions && (
            <input
              className="form-check-input mb-2"
              type="checkbox"
              name="country-origin-destination-switch"
              id="country-origin-destination-switch"
              checked={isFieldActive("country-switch")}
              onChange={() => toggleActiveField("country-switch")}
            />
          )}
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
              <MultiSelectControllerWithFlag
                control={control}
                flagFieldName="originCountryFlag"
                listFieldName="originCountries"
                defaultFlagType={defaultFlagType}
                listOptions={countryOptions}
                isActive={isFieldActive("country-switch")}
              />
            </div>
          </div>
          <div className="row">
            <div className="col-lg-1  col-form-label ">
              <label htmlFor="">To</label>
            </div>
            <div className="col-lg-11">
              <MultiSelectControllerWithFlag
                control={control}
                flagFieldName="destinationCountryFlag"
                listFieldName="destinationCountries"
                defaultFlagType={defaultFlagType}
                listOptions={countryOptions}
                isActive={isFieldActive("country-switch")}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripDetailsInputs;
