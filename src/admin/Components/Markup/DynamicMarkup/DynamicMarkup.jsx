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
import DynamicMarkupInputExtras from "./DynamicMarkupInputExtras";
import DynamicMarkupTable from "./DynamicMarkupTable";

const DynamicMarkup = () => {
  const [searchParam, setSearchParam] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);
  const [markupForUpdateId, setMarkupForUpdateId] = useState(null);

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
    refetch: refetchAllDynamicMarkups,
    isLoading: isAllDynamicMarkupsLoading,
    data: { data: allDynamicMarkups = {} } = {},
  } = useQuery(
    [
      `/api/DynamicMarkup/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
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

  const { data: { data: dynamicMarkupForUpdate = {} } = {} } = useQuery(
    [`/api/DynamicMarkup/Get/${markupForUpdateId}`],
    {
      enabled: !!markupForUpdateId,
    }
  );

  const setFormValues = () => {
    // check airlines flag
    if (dynamicMarkupForUpdate?.airlineFlag !== "None") {
      toggleActiveField("airline-switch", true);
    }
    // check trip type flag
    if (!!dynamicMarkupForUpdate?.tripTypes?.length) {
      toggleActiveField("tripTypes-switch", true);
    }
    // check cabin class flag
    if (!!dynamicMarkupForUpdate?.cabinClasses?.length) {
      toggleActiveField("cabinClasses-switch", true);
    }
    // check airport flag
    if (
      dynamicMarkupForUpdate?.originAirportFlag !== "None" ||
      dynamicMarkupForUpdate?.destinationAirportFlag !== "None"
    ) {
      toggleActiveField("airport-switch", true);
    }
    // check city flag
    if (
      dynamicMarkupForUpdate?.originCityFlag !== "None" ||
      dynamicMarkupForUpdate?.destinationCityFlag !== "None"
    ) {
      toggleActiveField("city-switch", true);
    }
    // check country flag
    if (
      dynamicMarkupForUpdate?.originCountryFlag !== "None" ||
      dynamicMarkupForUpdate?.destinationCountryFlag !== "None"
    ) {
      toggleActiveField("country-switch", true);
    }

    Object.entries(dynamicMarkupForUpdate).forEach(([key, value]) => {
      setValue(key, value);
    });

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  useEffect(() => {
    if (dynamicMarkupForUpdate.id) {
      setFormValues();
    }
  }, [dynamicMarkupForUpdate]);

  const { mutate: markupSubmission, isLoading: isMarkupSubmissionLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/DynamicMarkup/Add", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetchAllDynamicMarkups();
          handleReset();
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  const { mutate: markupUpdate, isLoading: markupUpdateLoading } = useMutation(
    (payload) => globalAxiosInstance.put("/api/DynamicMarkup/Update", payload),
    {
      onSuccess: ({ data }) => {
        notifySuccess(data?.message);
        refetchAllDynamicMarkups();
        handleReset();
      },
      onError: handleOnErrorValidationMessage,
    }
  );

  const handleFormSubmit = (data) => {
    if (markupForUpdateId) {
      markupUpdate(data);
    } else {
      markupSubmission(data);
    }
  };

  const handleReset = (clearForm = true) => {
    if (clearForm) {
      reset();
      setActiveFields({});
      setMarkupForUpdateId(null);
    } else {
      setFormValues();
    }
  };

  return (
    <div>
      <PageTitle motherMenu="Supplier Management" activeMenu="Dynamic Markup" />
      <div className="card">
        <div ref={inputFormRef} />
        <div className="card-header">
          <h4 className="card-title">Add Dynamic Markup</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(handleFormSubmit)}>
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
                <div className="col-lg-10 ms-auto d-flex gap-1">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isMarkupSubmissionLoading || markupUpdateLoading}
                  >
                    {isMarkupSubmissionLoading || markupUpdateLoading
                      ? "Loading..."
                      : dynamicMarkupForUpdate?.id
                      ? "Update"
                      : "Add"}
                  </button>
                  {!!dynamicMarkupForUpdate?.id && (
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() =>
                        handleReset(markupForUpdateId ? false : true)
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
                    {dynamicMarkupForUpdate?.id ? "Cancel" : "Reset"}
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
            <h4 className="card-title col-lg-8">Dynamic Markup List</h4>
            <TableSearchBar
              searchRef={searchRef}
              searchParam={searchParam}
              setSearchParam={setSearchParam}
              setPage={setPage}
            />
          </div>
          <div className="card-body">
            <DynamicMarkupTable
              data={allDynamicMarkups}
              dataLoading={isAllDynamicMarkupsLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              updateHandler={(id) => setMarkupForUpdateId(id)}
              refetch={refetchAllDynamicMarkups}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicMarkup;
