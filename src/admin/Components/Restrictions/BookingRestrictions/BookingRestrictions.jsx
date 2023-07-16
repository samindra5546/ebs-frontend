import { useMutation } from "@tanstack/react-query";
import React from "react";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import TripDetailsInputs from "../../Common/TripDetailsInputs";
import PageTitle from "../../SharedLayouts/PageTitle";
import BookingRestrictionsTable from "./BookingRestrictionsTable";

const BookingRestrictions = () => {
  const {
    mutate: restrictionSubmission,
    isLoading: restrictionSubmissionLoading,
  } = useMutation(
    (payload) =>
      globalAxiosInstance.post("/api/BookingRestriction/Add", payload),
    {
      onSuccess: console.log,
      onError: console.log,
    }
  );

  return (
    <div>
      <PageTitle motherMenu="Restrictions" activeMenu="Booking Restrictions" />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Add Booking Restriction</h4>
        </div>
        <div className="card-body">
          <TripDetailsInputs
            submitCallback={restrictionSubmission}
            submitLoading={restrictionSubmissionLoading}
          />
        </div>
      </div>
      <div className="col-lg-12">
        <BookingRestrictionsTable />
      </div>
    </div>
  );
};

export default BookingRestrictions;
