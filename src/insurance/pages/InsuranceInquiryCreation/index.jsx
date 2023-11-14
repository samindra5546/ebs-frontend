import React from "react";
import { useForm } from "react-hook-form";
import DatePickerController from "../../../flight/components/Common/FormComponents/DatePickerController";
import PhoneNumberInputController from "../../../flight/components/Common/FormComponents/PhoneNumberInputController";
import SelectInputController from "../../../flight/components/Common/FormComponents/SelectInputController";
import SimpleFormBuilder from "../../../flight/components/Common/FormComponents/SimpleFormBuilder";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";

const InsuranceInquiryCreation = () => {
  const { control } = useForm();

  const formInputs = [
    {
      name: "requestID",
    },
    {
      name: "requestDate",
      controller: DatePickerController,
    },
    {
      name: "customerName",
    },
    {
      name: "emailAddress",
      inputProps: {
        type: "email",
      },
    },
    {
      name: "phoneNumber",
      controller: PhoneNumberInputController,
    },
    {
      name: "destinationCountry",
      controller: SelectInputController,
    },
    {
      name: "journeyDate",
      controller: DatePickerController,
    },
    {
      name: "returnDate",
      controller: DatePickerController,
    },
    {
      name: "numberOfTravellers",
    },
  ];

  return (
    <div>
      <PageTitle
        activeMenu="Inquiry Creation"
        motherMenu="Inquiry & Bookings"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Inquiry Creation</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <SimpleFormBuilder
                  control={control}
                  formInputs={formInputs}
                  onFormSubmit={console.log}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceInquiryCreation;
