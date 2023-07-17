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
  const [searchParam, setSearchParam] = useState("t");
  const searchRef = useRef(null);
  const [bookingRestrictionUpdateId, setBookingRestrictionUpdateId] =
    useState(null);

  // page and size for pagination
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const { control, handleSubmit, reset } = useForm();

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
    reset({
      name: bookingRestrictionForUpdate.name,
      airlineFlag: bookingRestrictionForUpdate.airlineFlag,
      originAirportFlag: bookingRestrictionForUpdate.originAirportFlag,
      destinationAirportFlag:
        bookingRestrictionForUpdate.destinationAirportFlag,
      originCityFlag: bookingRestrictionForUpdate.originCityFlag,
      destinationCityFlag: bookingRestrictionForUpdate.destinationCityFlag,
      originCountryFlag: bookingRestrictionForUpdate.originCountryFlag,
      destinationCountryFlag:
        bookingRestrictionForUpdate.destinationCountryFlag,
      validFrom: bookingRestrictionForUpdate.validFrom,
      validTo: bookingRestrictionForUpdate.validTo,
      remarks: bookingRestrictionForUpdate.remarks,
      isActive: bookingRestrictionForUpdate.isActive,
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
        reset({});
      },
      onError: handleOnErrorValidationMessage,
    }
  );

  const handleFormSubmit = (data) => {
    restrictionSubmission(data);
  };

  return (
    <div>
      <PageTitle motherMenu="Restrictions" activeMenu="Booking Restrictions" />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Add Booking Restriction</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <TripDetailsInputs
              submitLoading={restrictionSubmissionLoading}
              control={control}
              reset={reset}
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
