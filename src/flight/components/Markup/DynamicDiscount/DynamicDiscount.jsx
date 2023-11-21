import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { scrollToForm } from "../../../../utilities/helperUtils";
import useFlightCreate from "../../../hooks/useFlightCreate";
import useFlightUpdate from "../../../hooks/useFlightUpdate";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import TripDetailsInputs from "../../Common/TripDetailsInputs";
import TripDetailsRemarksStatus from "../../Common/TripDetailsRemarksStatus";
import PageTitle from "../../SharedLayouts/PageTitle";
import DynamicDiscountInputExtras from "./DynamicDiscountInputExtras";
import DynamicDiscountTable from "./DynamicDiscountTable";

const FLAG_TYPES = ["None", "All", "Only", "AllExcept"];
const REQUIRED_FLAG_TYPES = ["Only", "AllExcept"];

const dynamicDiscountSchema = yup.object().shape({
  name: yup
    .string()
    .required("Name is required")
    .max(200, "Name can not be more than 200 characters"),
  discountCode: yup
    .string()
    .required("Discount Code is required")
    .max(50, "Discount Code can not be more than 200 characters"),
  description: yup
    .string()
    .required("Description is required")
    .max(2000, "Description can not be more than 200 characters"),
  suppliers: yup.array().min(1, "Suppliers are required"),
  tripTypes: yup.array().min(1, "Trip types are required"),
  cabinClasses: yup.array().min(1, "Cabin classes are required"),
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
  discountType: yup.string().oneOf(["F", "P"], "Discount type is required"),
  discountValue: yup
    .string()
    .test("isValue", "Value type is not selected", (value, context) => {
      return !!context.parent.discountValue;
    })
    .test(
      "greaterThanZero",
      "Min 1 digit, Max input value 99, after Decimal point 2 digits.",
      (value, context) => {
        // Check the condition based on type
        if (context.parent.discountType === "P") {
          return (
            parseInt(value) > 0 &&
            parseInt(value) < 100 &&
            value.match(/^\d+(?:\.\d{1,2})?$/)
          );
        }
        return true;
      },
    )
    .test(
      "2DigitAndMax16Num",
      "Min 1 digit, Max 16 digits, after Decimal point 2 digits.",
      (value, context) => {
        // Check the condition based on type
        if (context.parent.discountType === "F") {
          return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
        }
        return true;
      },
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

const DynamicDiscount = () => {
  const [discountForUpdateId, setDiscountForUpdateId] = useState(null);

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
    resolver: yupResolver(dynamicDiscountSchema),
  });

  const {
    refetch: refetchAllDynamicDiscounts,
    isLoading: isAllDynamicDiscountsLoading,
    data: { data: allDynamicDiscounts = {} } = {},
  } = useQuery(
    [
      `/api/DynamicDiscount/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  const { data: { data: dynamicDiscountForUpdate = {} } = {} } = useQuery(
    [`/api/DynamicDiscount/Get/${discountForUpdateId}`],
    {
      enabled: !!discountForUpdateId,
    },
  );

  const setFormValues = () => {
    setActiveFields({
      "airlines-switch": Boolean(
        dynamicDiscountForUpdate?.airlineFlag !== "None",
      ),
      "airport-switch": Boolean(
        dynamicDiscountForUpdate?.originAirportFlag !== "None" ||
          dynamicDiscountForUpdate?.destinationAirportFlag !== "None",
      ),
      "city-switch": Boolean(
        dynamicDiscountForUpdate?.originCityFlag !== "None" ||
          dynamicDiscountForUpdate?.destinationCityFlag !== "None",
      ),
      "country-switch": Boolean(
        dynamicDiscountForUpdate?.originCountryFlag !== "None" ||
          dynamicDiscountForUpdate?.destinationCountryFlag !== "None",
      ),
    });

    Object.entries(dynamicDiscountForUpdate).forEach(([key, value]) => {
      setValue(key, value);
    });

    setFocus("name");
    scrollToForm();
  };

  useEffect(() => {
    if (dynamicDiscountForUpdate.id) {
      setFormValues();
    }
  }, [dynamicDiscountForUpdate]);

  // ADD mutation
  const { mutate: discountSubmission, isLoading: isDiscountSubmissionLoading } =
    useFlightCreate({
      endpoint: "/api/DynamicDiscount/Add",
      onSuccess: () => {
        refetchAllDynamicDiscounts();
        handleReset();
      },
    });

  // PUT mutation
  const { mutate: discountUpdate, isLoading: discountUpdateLoading } =
    useFlightUpdate({
      endpoint: "/api/DynamicDiscount/Update",
      onSuccess: () => {
        refetchAllDynamicDiscounts();
        handleReset();
      },
    });

  const handleFormSubmit = ({ validFrom, validTo, ...restData }) => {
    const payload = {
      ...restData,
      validFrom: moment(validFrom).format("YYYY-MM-DDTHH:mm"),
      validTo: moment(validTo).format("YYYY-MM-DDTHH:mm"),
    };

    if (discountForUpdateId) {
      discountUpdate(payload);
    } else {
      discountSubmission(payload);
    }
  };

  const handleReset = (clearForm = true) => {
    if (clearForm) {
      reset();
      setActiveFields({});
      setDiscountForUpdateId(null);
    } else {
      setFormValues();
    }
  };

  return (
    <div>
      <PageTitle motherMenu="Dynamic Selection" activeMenu="Discount" />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Add Dynamic Discount</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="form-validation">
              {/* Name */}
              <div className="form-group mb-3 row">
                <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                  <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                    Discount Name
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
                        placeholder="Enter Dynamic Discount Name"
                        {...field}
                      />
                      {error && (
                        <p className="text-danger m-0">{error?.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>
              {/* Code */}
              <div className="form-group mb-3 row">
                <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                  <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                    Discount Code
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>
                <Controller
                  control={control}
                  name="discountCode"
                  defaultValue={""}
                  render={({ field, fieldState: { error } }) => (
                    <div className="col-lg-8">
                      <input
                        className="form-control"
                        id="val-discountCode"
                        name="val-discountCode"
                        placeholder="Enter Dynamic Discount Code"
                        {...field}
                      />
                      {error && (
                        <p className="text-danger m-0">{error?.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <div className="form-group mb-3 row">
                <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                  <label
                    htmlFor="description-switch"
                    className="mb-1 ms-4 ps-1"
                  >
                    Description
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>
                <div className="col-lg-8">
                  <Controller
                    control={control}
                    name="description"
                    defaultValue={""}
                    render={({ field, fieldState: { error } }) => (
                      <>
                        <textarea
                          className="form-txtarea form-control no-resize"
                          id="val-description"
                          name="val-description"
                          rows="4"
                          placeholder="Write description"
                          {...field}
                        />

                        {!!error && (
                          <p className="text-danger m-0">{error?.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
              </div>

              <TripDetailsInputs
                control={control}
                toggleActiveField={toggleActiveField}
                isFieldActive={isFieldActive}
              />

              <hr />
              <DynamicDiscountInputExtras control={control} />

              <TripDetailsRemarksStatus
                control={control}
                watch={watch}
                updateHanderData={dynamicDiscountForUpdate}
              />

              {/* actions */}
              <div className="form-group mb-3 row gap-2">
                <div className="col-lg-10 ms-auto d-flex gap-1">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      isDiscountSubmissionLoading || discountUpdateLoading
                    }
                  >
                    {isDiscountSubmissionLoading || discountUpdateLoading
                      ? "Loading..."
                      : dynamicDiscountForUpdate?.id
                      ? "Update"
                      : "Add"}
                  </button>
                  {!!dynamicDiscountForUpdate?.id && (
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() =>
                        handleReset(discountForUpdateId ? false : true)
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
                    {dynamicDiscountForUpdate?.id ? "Cancel" : "Reset"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between flex-wrap gap-2">
            <h4 className="card-title">Dynamic Discount List</h4>
            <TableSearchBar />
          </div>
          <div className="card-body">
            <DynamicDiscountTable
              data={allDynamicDiscounts}
              dataLoading={isAllDynamicDiscountsLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              updateHandler={(id) => {
                setDiscountForUpdateId(id);
                reset();
              }}
              refetch={refetchAllDynamicDiscounts}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicDiscount;
