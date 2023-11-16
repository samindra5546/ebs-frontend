import { useQuery } from "@tanstack/react-query";
import React from "react";
import { useForm } from "react-hook-form";
import DatePickerController from "../../../flight/components/Common/FormComponents/DatePickerController";
import PhoneNumberInputController from "../../../flight/components/Common/FormComponents/PhoneNumberInputController";
import ReactSelectInputController from "../../../flight/components/Common/FormComponents/ReactSelectInputController";
import SelectInputController from "../../../flight/components/Common/FormComponents/SelectInputController";
import SimpleFormActions from "../../../flight/components/Common/FormComponents/SimpleFormActions";
import SimpleFormBuilder from "../../../flight/components/Common/FormComponents/SimpleFormBuilder";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import useFlightCreate from "../../../flight/hooks/useFlightCreate";

const InsuranceInquiryCreation = () => {
  const { control, handleSubmit, reset } = useForm();

  const { data: { data: countryOptions = [] } = {} } = useQuery([
    "/api/Country/DropdownForCountries",
  ]);

  const { data: { data: insuranceSuppliers = [] } = {} } = useQuery([
    "/api/InsuranceSupplier/DropdownForInsuranceSuppliers",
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
    {
      name: "commonSupplierId",
      label: "Supplier",
      controller: SelectInputController,
      inputProps: {
        options: insuranceSuppliers,
      },
    },
    {
      name: "netInvoiceAmount",
      inputProps: {
        type: "number",
      },
    },
  ];

  const {
    mutate: inquiryCreateMutation,
    isLoading: inquiryCreateLoading,
    data: { data: inquiryCreatedData = {} } = {},
  } = useFlightCreate({
    endpoint: "/api/InsuranceInquiry/Add",
  });

  console.log(inquiryCreatedData);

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
