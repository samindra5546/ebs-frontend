import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import TableSearchBar from "../../Common/TableSearchBar";
import TripDetailsInputs from "../../Common/TripDetailsInputs";
import TripDetailsRemarksStatus from "../../Common/TripDetailsRemarksStatus";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import DynamicSupplierCommisionInputExtras from "./DynamicMarkupInputExtras";
import DynamicSupplierCommisionTable from "./DynamicMarkupTable";

const DynamicSupplierCommision = () => {
  const [searchParam, setSearchParam] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);
  const [supplierCommissionForUpdateId, setSupplierCommissionForUpdateId] =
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

  const {
    refetch: refetchAllDynamicSupplierCommissions,
    isLoading: isAllDynamicSupplierCommissionsLoading,
    data: { data: allDynamicSupplierCommissions = {} } = {},
  } = useQuery(
    [
      `/api/DynamicSupplierCommission/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        // Go one page back
        if (page > 1 && page * size - size >= data?.totalRecords) {
          setPage((page) => page - 1);
        }
      },
    }
  );

  const { data: { data: dynamicSupplierCommissionForUpdate = {} } = {} } =
    useQuery(
      [`/api/DynamicSupplierCommission/Get/${supplierCommissionForUpdateId}`],
      {
        enabled: !!supplierCommissionForUpdateId,
      }
    );

  const setFormValues = () => {
    // check airlines flag
    if (dynamicSupplierCommissionForUpdate?.airlineFlag !== "None") {
      toggleActiveField("airline-switch", true);
    }
    // check trip type flag
    if (!!dynamicSupplierCommissionForUpdate?.tripTypes?.length) {
      toggleActiveField("tripTypes-switch", true);
    }
    // check cabin class flag
    if (!!dynamicSupplierCommissionForUpdate?.cabinClasses?.length) {
      toggleActiveField("cabinClasses-switch", true);
    }
    // check airport flag
    if (
      dynamicSupplierCommissionForUpdate?.originAirportFlag !== "None" ||
      dynamicSupplierCommissionForUpdate?.destinationAirportFlag !== "None"
    ) {
      toggleActiveField("airport-switch", true);
    }
    // check city flag
    if (
      dynamicSupplierCommissionForUpdate?.originCityFlag !== "None" ||
      dynamicSupplierCommissionForUpdate?.destinationCityFlag !== "None"
    ) {
      toggleActiveField("city-switch", true);
    }
    // check country flag
    if (
      dynamicSupplierCommissionForUpdate?.originCountryFlag !== "None" ||
      dynamicSupplierCommissionForUpdate?.destinationCountryFlag !== "None"
    ) {
      toggleActiveField("country-switch", true);
    }

    Object.entries(dynamicSupplierCommissionForUpdate).forEach(
      ([key, value]) => {
        setValue(key, value);
      }
    );

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  useEffect(() => {
    if (dynamicSupplierCommissionForUpdate.id) {
      setFormValues();
    }
  }, [dynamicSupplierCommissionForUpdate]);

  const {
    mutate: supplierCommissionSubmission,
    isLoading: isSupplierCommissionSubmissionLoading,
  } = useMutation(
    (payload) =>
      globalAxiosInstance.post("/api/DynamicSupplierCommission/Add", payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        refetchAllDynamicSupplierCommissions();
        handleReset();
      },
      onError: handleOnErrorValidationMessage,
    }
  );

  const {
    mutate: supplierCommissionUpdate,
    isLoading: supplierCommissionUpdateLoading,
  } = useMutation(
    (payload) =>
      globalAxiosInstance.put("/api/DynamicSupplierCommission/Update", payload),
    {
      onSuccess: ({ data }) => {
        notifySuccess(data?.message);
        refetchAllDynamicSupplierCommissions();
        handleReset();
      },
      onError: handleOnErrorValidationMessage,
    }
  );

  const handleFormSubmit = (data) => {
    if (supplierCommissionForUpdateId) {
      supplierCommissionUpdate(data);
    } else {
      supplierCommissionSubmission(data);
    }
  };

  const handleReset = (clearForm = true) => {
    if (clearForm) {
      reset();
      setActiveFields({});
      setSupplierCommissionForUpdateId(null);
    } else {
      setFormValues();
    }
  };

  return (
    <div>
      <PageTitle
        motherMenu="Supplier Management"
        activeMenu="Dynamic Supplier Commision"
      />
      <div className="card">
        <div ref={inputFormRef} />
        <div className="card-header">
          <h4 className="card-title">Add Dynamic Supplier Commision</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="form-validation">
              {/* Name */}
              <div className="form-group mb-3 row">
                <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                  <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                    Dynamic Supplier Commision Name
                  </label>
                </div>
                <Controller
                  control={control}
                  name="name"
                  defaultValue={""}
                  rules={{
                    required: {
                      value: true,
                      message: "Dynamic Supplier Commision Name is required",
                    },
                  }}
                  render={({ field, fieldState: { error } }) => (
                    <div className="col-lg-8">
                      <input
                        className="form-control"
                        id="val-name"
                        name="val-name"
                        placeholder="Enter Dynamic Supplier Commision Name"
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
              <DynamicSupplierCommisionInputExtras control={control} />

              <TripDetailsRemarksStatus control={control} />

              {/* actions */}
              <div className="form-group mb-3 row gap-2">
                <div className="col-lg-10 ms-auto d-flex gap-1">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      isSupplierCommissionSubmissionLoading ||
                      supplierCommissionUpdateLoading
                    }
                  >
                    {isSupplierCommissionSubmissionLoading ||
                    supplierCommissionUpdateLoading
                      ? "Loading..."
                      : dynamicSupplierCommissionForUpdate?.id
                      ? "Update"
                      : "Add"}
                  </button>
                  {!!dynamicSupplierCommissionForUpdate?.id && (
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() =>
                        handleReset(
                          supplierCommissionForUpdateId ? false : true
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
                    {dynamicSupplierCommissionForUpdate?.id
                      ? "Cancel"
                      : "Reset"}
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
            <h4 className="card-title col-lg-8">
              Dynamic Supplier Commision List
            </h4>
            <TableSearchBar
              searchRef={searchRef}
              searchParam={searchParam}
              setSearchParam={setSearchParam}
              setPage={setPage}
            />
          </div>
          <div className="card-body">
            <DynamicSupplierCommisionTable
              data={allDynamicSupplierCommissions}
              dataLoading={isAllDynamicSupplierCommissionsLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              updateHandler={(id) => setSupplierCommissionForUpdateId(id)}
              refetch={refetchAllDynamicSupplierCommissions}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicSupplierCommision;
