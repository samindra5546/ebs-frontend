import React from "react";
import FormInputLabel from "../../../../Common/FormComponents/FormInputLabel";
import TextInputController from "../../../../Common/FormComponents/TextInputController";

const BookingDetailsForm = ({ control = {} }) => {
  return (
    <div>
      <div className="row">
        <div className="col-xl-6 form-group mb-2 row ">
          <div className="col-lg-4">
            <FormInputLabel label="Booking ID" inputName="bookingCode" />
          </div>
          <div className="col-lg-6">
            <TextInputController
              readOnly
              control={control}
              name="bookingCode"
            />
          </div>
        </div>
        <div className="col-xl-6 form-group mb-2 row ">
          <div className="col-lg-4">
            <FormInputLabel label="Supplier PNR" inputName="supplierPNR" />
          </div>
          <div className="col-lg-6">
            <TextInputController
              readOnly
              control={control}
              name="supplierPNR"
            />
          </div>
        </div>
        <div className="col-xl-6 form-group mb-2 row ">
          <div className="col-lg-4">
            <FormInputLabel label="Airline PNR" inputName="airlinePNR" />
          </div>
          <div className="col-lg-6">
            <TextInputController readOnly control={control} name="airlinePNR" />
          </div>
        </div>
        <div className="col-xl-6 form-group mb-2 row ">
          <div className="col-lg-4">
            <FormInputLabel label="Journey Type" inputName="tripType" />
          </div>
          <div className="col-lg-6">
            <TextInputController control={control} name="tripType" />
          </div>
        </div>
        <div className="col-xl-6 form-group mb-2 row ">
          <div className="col-lg-4">
            <FormInputLabel label="Ticket Status" inputName="ticketStatus" />
          </div>
          <div className="col-lg-6">
            <TextInputController
              readOnly
              control={control}
              name="ticketStatus"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailsForm;
