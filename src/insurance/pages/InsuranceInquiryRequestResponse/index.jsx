import { useQuery } from "@tanstack/react-query";
import React from "react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import DatePickerController from "../../../flight/components/Common/FormComponents/DatePickerController";
import ReactSelectInputController from "../../../flight/components/Common/FormComponents/ReactSelectInputController";
import SelectInputController from "../../../flight/components/Common/FormComponents/SelectInputController";
import SimpleFormActions from "../../../flight/components/Common/FormComponents/SimpleFormActions";
import SimpleFormBuilder from "../../../flight/components/Common/FormComponents/SimpleFormBuilder";
import TextAreaInputController from "../../../flight/components/Common/FormComponents/TextAreaInputController";
import CustomTable from "../../../flight/components/Common/TableComponents/CustomTable";
import TablePagination from "../../../flight/components/Common/TableComponents/TablePagination";
import CustomLoading from "../../../flight/components/SharedLayouts/CustomLoading";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../flight/hooks/useUrlPagination";

const InsuranceInquiryRequestResponse = () => {
  const { page, size } = useUrlPagination();
  const { inquiryId } = useParams();
  const { control, handleSubmit, reset, setValue } = useForm();

  const { data: { data: countryOptions = [] } = {} } = useQuery([
    "/api/Country/DropdownForCountries",
  ]);

  const formInputs = [
    {
      name: "customerName",
      inputProps: {
        readOnly: true,
      },
    },
    {
      name: "email",
      label: "Customer Email",
      inputProps: {
        readOnly: true,
      },
    },
    {
      name: "phone",
      label: "Customer Phone",
      inputProps: {
        readOnly: true,
      },
    },
    {
      name: "dateofInquiry",
      controller: DatePickerController,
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
        // readOnly: true,
        type: "number",
      },
    },
    {
      name: "responseDate",
      controller: DatePickerController,
      inputProps: {
        readOnly: true,
      },
    },
    {
      name: "responseText",
      controller: TextAreaInputController,
    },
    {
      name: "nextReminderDate",
      controller: DatePickerController,
    },
    {
      name: "status",
      controller: SelectInputController,
    },
  ];

  const setFormValues = (data) => {
    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });
  };

  const tableColumns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => index + 1,
    },
    {
      field: "responseDate",
    },
    {
      field: "responseMessage",
    },
    {
      field: "nextReminderDate",
    },
    {
      field: "status",
    },
  ];

  //#region Insurance Inquiry Request Response Queries

  const {
    data: { data: inquiryRequestDetails = {} } = {},
    isLoading: inquiryRequestDetailsLoading,
  } = useQuery(
    [
      `/api/InsuranceInquiry/GetInsuranceBookingInfoForInquiryResponse?InsuranceBookingId=${inquiryId}`,
    ],
    {
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
    },
  );

  const {
    data: { data: allInquiryRequestResponseHistory = {} } = {},
    isLoading: allInquiryRequestResponseHistoryLoading,
  } = useQuery([
    `/api/InsuranceInquiry/GetInsuranceBookingInquiryResponseList?InsuranceBookingId=${inquiryId}&PageNumber=${page}&PageSize=${size}`,
  ]);
  //#endregion

  const handleFormSubmit = (data) => {
    console.log(data);
  };

  return (
    <div>
      <PageTitle
        isBack
        subMenus={["Inquiry Request Response"]}
        activeMenu="Inquiry List"
        motherMenu="Inquiry & Bookings"
      />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Package Inquiry Info</h4>
        </div>
        <div className="card-body">
          {inquiryRequestDetailsLoading ? (
            <CustomLoading fullscreen={false} />
          ) : (
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <SimpleFormBuilder
                isSingleColumn
                control={control}
                formInputs={formInputs}
              />

              <SimpleFormActions
                isSingleColumn
                onFormReset={() => setFormValues(inquiryRequestDetails)}
                // onUpdateReset={() => setFormValues(supplierForUpdate)}
                // isUpdating={!!supplierForUpdate?.id}
                // isLoading={supplierCreateLoading || supplierUpdateLoading}
              />
            </form>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Inquiry History List</h4>
        </div>
        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={allInquiryRequestResponseHistory?.data}
            tableLoading={allInquiryRequestResponseHistoryLoading}
          />

          <TablePagination
            totalPages={allInquiryRequestResponseHistory?.totalPages}
            totalRecords={allInquiryRequestResponseHistory?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default InsuranceInquiryRequestResponse;
