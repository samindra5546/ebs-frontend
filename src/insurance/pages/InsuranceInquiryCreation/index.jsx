import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import DatePickerController from "../../../flight/components/Common/FormComponents/DatePickerController";
import PhoneNumberInputController from "../../../flight/components/Common/FormComponents/PhoneNumberInputController";
import ReactSelectInputController from "../../../flight/components/Common/FormComponents/ReactSelectInputController";
import SimpleFormActions from "../../../flight/components/Common/FormComponents/SimpleFormActions";
import SimpleFormBuilder from "../../../flight/components/Common/FormComponents/SimpleFormBuilder";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import useFlightCreate from "../../../flight/hooks/useFlightCreate";

const InsuranceInquiryCreation = () => {
  const [inquiryForUpdate, setInquiryForUpdate] = useState(null);
  const { control, handleSubmit, reset } = useForm();

  const { data: { data: countryOptions = [] } = {} } = useQuery([
    "/api/Country/DropdownForCountries",
  ]);

  const formInputs = [
    {
      name: "requestID",
      inputProps: {
        readOnly: true,
      },
    },
    {
      name: "requestDate",
      controller: DatePickerController,
      inputProps: {
        readOnly: true,
      },
    },
    {
      name: "customerName",
    },
    {
      name: "email",
      inputProps: {
        type: "email",
      },
    },
    {
      name: "phone",
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: "phoneCountryCode",
      },
    },
    {
      name: "destinationCountryId",
      label: "Destination Country",
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions,
      },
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
      name: "numberOfTravelers",
      inputProps: {
        type: "number",
      },
    },
  ];

  const { mutate: inquiryCreateMutation, isLoading: inquiryCreateLoading } =
    useFlightCreate({
      endpoint: "/api/InsuranceInquiry/InsuranceInquiryRegistraionAdd",
      onSuccess: ({ data }) => setInquiryForUpdate(data),
    });

  console.log(inquiryForUpdate);

  const handleFormSubmit = (data) => {
    inquiryCreateMutation(data);
  };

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
              <form onSubmit={handleSubmit(handleFormSubmit)}>
                <SimpleFormBuilder control={control} formInputs={formInputs} />

                <SimpleFormActions
                  onFormReset={reset}
                  // onUpdateReset={() => setFormValues(supplierForUpdate)}
                  // isUpdating={!!supplierForUpdate?.id}
                  isLoading={inquiryCreateLoading}
                />
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceInquiryCreation;
