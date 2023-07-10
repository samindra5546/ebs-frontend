import React from "react";
import TripDetailsInputs from "../../Common/TripDetailsInputs";
import PageTitle from "../../SharedLayouts/PageTitle";

const BookingRestrictions = () => {
  const submitCallback = (data) => {
    console.log(data);
  };

  return (
    <div>
      <PageTitle motherMenu="Restrictions" activeMenu="Booking Restrictions" />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Add Booking Restriction</h4>
        </div>
        <div className="card-body">
          <TripDetailsInputs submitCallback={submitCallback} />
        </div>
      </div>
    </div>
  );
};

export default BookingRestrictions;
