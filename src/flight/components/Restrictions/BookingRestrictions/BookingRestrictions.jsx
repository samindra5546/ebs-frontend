import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";

import moment from "moment";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import TripDetailsInputs from "../../Common/TripDetailsInputs";
import TripDetailsRemarksStatus from "../../Common/TripDetailsRemarksStatus";
import PageTitle from "../../SharedLayouts/PageTitle";
import BookingRestrictionsTable from "./BookingRestrictionsTable";

const FLAG_TYPES = ["None", "All", "Only", "AllExcept"];
const REQUIRED_FLAG_TYPES = ["Only", "AllExcept"];

const bookingRestrictionSchema = yup.object().shape({
  name: yup
    .string()
    .required("Name is required")
    .max(200, "Name can not be more than 200 characters"),
  suppliers: yup.array().min(1, "Suppliers are required"),
  tripTypes: yup.array().notRequired(),
  cabinClasses: yup.array().notRequired(),
  airlineFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required("Airline flag is required"),
  airlines: yup
    .array()
    .when("airlineFlag", (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, "Airlines are required")
        : schema.notRequired(),
    ),
  originAirportFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required("Origin airport flag is required"),
  originAirports: yup
    .array()
    .when("originAirportFlag", (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, "Origin airports are required")
        : schema.notRequired(),
    ),
  destinationAirportFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required("Destination airport flag is required"),
  destinationAirports: yup
    .array()
    .when("destinationAirportFlag", (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, "Destination airports are required")
        : schema.notRequired(),
    ),
  originCityFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required("Origin city flag is required"),
  originCities: yup
    .array()
    .when("originCityFlag", (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, "Origin Cities are required")
        : schema.notRequired(),
    ),
  destinationCityFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required("Destination city flag is required"),
  destinationCities: yup
    .array()
    .when("destinationCityFlag", (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, "Destination Cities are required")
        : schema.notRequired(),
    ),
  originCountryFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required("Origin country flag is required"),
  originCountries: yup
    .array()
    .when("originCountryFlag", (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, "Origin Countries are required")
        : schema.notRequired(),
    ),
  destinationCountryFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required("Destination country flag is required"),
  destinationCountries: yup
    .array()
    .when("destinationCountryFlag", (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, "Destination Countries are required")
        : schema.notRequired(),
    ),
  validFrom: yup
    .date()
    .typeError("Valid from date must be a valid date")
    .required("Valid from date is required"),
  validTo: yup
    .date()
    .typeError("Valid to date must be a valid date")
    .required("Valid to date is required")
    .when("validFrom", (value, schema) =>
      value[0] instanceof Date && !isNaN(value[0])
        ? schema.min(value[0], "Valid to must be greater than valid from")
        : schema,
    ),
  isActive: yup.boolean().required("isActive is required"),
  remarks: yup.string(),
});

const BookingRestrictions = () => {
  const inputFormRef = useRef(null);
  const [bookingRestrictionUpdateId, setBookingRestrictionUpdateId] =
    useState(null);

  // page and size for pagination
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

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

  const { control, handleSubmit, reset, setValue, setFocus, watch } = useForm({
    mode: "all",
    resolver: yupResolver(bookingRestrictionSchema),
  });

  const {
    refetch: refetchAllRestrictions,
    isLoading: isAllBookingRestrictionsLoading,
    data: { data: allBookingRestrictions = {} } = {},
  } = useQuery(
    [
      `/api/BookingRestriction/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  const { data: { data: bookingRestrictionForUpdate = {} } = {} } = useQuery(
    [`/api/BookingRestriction/Get/${bookingRestrictionUpdateId}`],
    {
      enabled: !!bookingRestrictionUpdateId,
    },
  );

  const setFormValues = () => {
    // check airlines flag
    if (bookingRestrictionForUpdate?.airlineFlag !== "None") {
      toggleActiveField("airline-switch", true);
    }
    // check trip type flag
    if (bookingRestrictionForUpdate?.tripTypes?.length) {
      toggleActiveField("tripTypes-switch", true);
    }
    // check cabin class flag
    if (bookingRestrictionForUpdate?.cabinClasses?.length) {
      toggleActiveField("cabinClasses-switch", true);
    }
    // check cabin class flag
    if (bookingRestrictionForUpdate?.bookingRestrictionRBDs?.length) {
      toggleActiveField("bookingRestrictionRBDs-switch", true);
    }
    // check airport flag
    if (
      bookingRestrictionForUpdate?.originAirportFlag !== "None" ||
      bookingRestrictionForUpdate?.destinationAirportFlag !== "None"
    ) {
      toggleActiveField("airport-switch", true);
    }
    // check city flag
    if (
      bookingRestrictionForUpdate?.originCityFlag !== "None" ||
      bookingRestrictionForUpdate?.destinationCityFlag !== "None"
    ) {
      toggleActiveField("city-switch", true);
    }
    // check country flag
    if (
      bookingRestrictionForUpdate?.originCountryFlag !== "None" ||
      bookingRestrictionForUpdate?.destinationCountryFlag !== "None"
    ) {
      toggleActiveField("country-switch", true);
    }

    Object.entries(bookingRestrictionForUpdate).forEach(([key, value]) => {
      setValue(key, value);
    });

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  useEffect(() => {
    if (bookingRestrictionForUpdate?.id) {
      setFormValues();
    }
  }, [bookingRestrictionForUpdate]);

  const {
    mutate: restrictionSubmission,
    isLoading: restrictionSubmissionLoading,
  } = useMutation(
    (payload) =>
      mutationToaster(flightAPI.post("/api/BookingRestriction/Add", payload)),
    {
      onSuccess: () => {
        refetchAllRestrictions();
        handleReset();
      },
    },
  );

  const { mutate: restrictionUpdate, isLoading: restrictionUpdateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          flightAPI.put("/api/BookingRestriction/Update", payload),
        ),
      {
        onSuccess: () => {
          refetchAllRestrictions();
          handleReset();
        },
      },
    );

  const handleFormSubmit = ({ validFrom, validTo, ...restData }) => {
    const payload = {
      ...restData,
      validFrom: moment(validFrom).format("YYYY-MM-DDTHH:mm"),
      validTo: moment(validTo).format("YYYY-MM-DDTHH:mm"),
    };

    if (bookingRestrictionForUpdate?.id) {
      restrictionUpdate(payload);
    } else {
      restrictionSubmission(payload);
    }
  };

  const handleReset = (clearForm = true) => {
    if (clearForm) {
      reset();
      setActiveFields({});
      setBookingRestrictionUpdateId(null);
    } else {
      setFormValues();
    }
  };

  return (
    <div>
      <PageTitle
        motherMenu="Dynamic Selection"
        activeMenu="Booking Restrictions"
      />
      <div className="card">
        <div ref={inputFormRef} />
        <div className="card-header">
          <h4 className="card-title">Add Booking Restriction</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="form-validation">
              {/* Name */}
              <div className="form-group mb-3 row">
                <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                  <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                    Restriction Name
                    <span className="text-danger">&nbsp;*</span>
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
                      {error && (
                        <p className="text-danger m-0">{error?.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <TripDetailsInputs
                control={control}
                reset={handleReset}
                toggleActiveField={toggleActiveField}
                isFieldActive={isFieldActive}
              />

              <hr />

              <TripDetailsRemarksStatus
                control={control}
                watch={watch}
                updateHanderData={bookingRestrictionForUpdate}
              />

              {/* actions */}
              <div className="form-group mb-3 row gap-2">
                <div className="col-lg-10 ms-auto d-flex gap-1">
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
                          bookingRestrictionForUpdate?.id ? false : true,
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
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title col-lg-8">Booking Restriction List</h4>
            <TableSearchBar />
          </div>
          <div className="card-body">
            <BookingRestrictionsTable
              data={allBookingRestrictions}
              dataLoading={isAllBookingRestrictionsLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              updateHandler={(id) => setBookingRestrictionUpdateId(id)}
              refetch={refetchAllRestrictions}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingRestrictions;
