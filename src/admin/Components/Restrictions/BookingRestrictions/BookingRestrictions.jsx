import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import TableSearchBar from "../../Common/TableSearchBar";
import TripDetailsInputs from "../../Common/TripDetailsInputs";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import BookingRestrictionsTable from "./BookingRestrictionsTable";

const BookingRestrictions = () => {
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

  const {
    refetch: refetchAllRestrictions,
    isLoading: isAllBookingRestrictionsLoading,
    data: { data: allBookingRestrictions = {} } = {},
  } = useQuery([
    `/api/BookingRestriction/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
  ]);

  const { data: { data: bookingRestrictionForUpdate = {} } = {} } = useQuery(
    [`/api/BookingRestriction/Get/${bookingRestrictionUpdateId}`],
    {
      enabled: !!bookingRestrictionUpdateId,
    }
  );

  const setFormValues = () => {
    // check airlines flag
    if (bookingRestrictionForUpdate?.airlineFlag !== "None") {
      toggleActiveField("airline-switch", true);
    }
    // check trip type flag
    if (!!bookingRestrictionForUpdate?.tripTypes?.length) {
      toggleActiveField("tripTypes-switch", true);
    }
    // check cabin class flag
    if (!!bookingRestrictionForUpdate?.cabinClasses?.length) {
      toggleActiveField("cabinClasses-switch", true);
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

    Object.keys(bookingRestrictionForUpdate).forEach((key) => {
      setValue(key, bookingRestrictionForUpdate[key]);
    });

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  useEffect(() => {
    if (bookingRestrictionForUpdate.id) {
      setFormValues();
    }
  }, [bookingRestrictionForUpdate]);

  const {
    mutate: restrictionSubmission,
    isLoading: restrictionSubmissionLoading,
  } = useMutation(
    (payload) =>
      globalAxiosInstance.post("/api/BookingRestriction/Add", payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        refetchAllRestrictions();
        handleReset();
      },
      onError: handleOnErrorValidationMessage,
    }
  );

  const { mutate: restrictionUpdate, isLoading: restrictionUpdateLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.put("/api/BookingRestriction/Update", payload),
      {
        onSuccess: ({ data }) => {
          notifySuccess(data?.message);
          refetchAllRestrictions();
          handleReset();
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  const handleFormSubmit = (data) => {
    if (bookingRestrictionForUpdate?.id) {
      restrictionUpdate(data);
    } else {
      restrictionSubmission(data);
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
      <PageTitle motherMenu="Restrictions" activeMenu="Booking Restrictions" />
      <div className="card">
        <div ref={inputFormRef} />
        <div className="card-header">
          <h4 className="card-title">Add Booking Restriction</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <TripDetailsInputs
              submitLoading={
                restrictionSubmissionLoading || restrictionUpdateLoading
              }
              control={control}
              reset={handleReset}
              setValue={setValue}
              toggleActiveField={toggleActiveField}
              isFieldActive={isFieldActive}
            />
          </form>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title col-lg-8">Booking Restriction List</h4>
            <TableSearchBar
              searchRef={searchRef}
              searchParam={searchParam}
              setSearchParam={setSearchParam}
              setPage={setPage}
            />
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
