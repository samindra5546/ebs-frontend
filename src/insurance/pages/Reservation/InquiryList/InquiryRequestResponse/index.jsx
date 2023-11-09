import React from "react";
import { useForm } from "react-hook-form";
import DatePickerController from "../../../../../flight/components/Common/FormComponents/DatePickerController";
import FilePickerController from "../../../../../flight/components/Common/FormComponents/FilePickerController";
import ReactSelectInputController from "../../../../../flight/components/Common/FormComponents/ReactSelectInputController";
import SelectInputController from "../../../../../flight/components/Common/FormComponents/SelectInputController";
import SimpleFormBuilder from "../../../../../flight/components/Common/FormComponents/SimpleFormBuilder";
import TextAreaInputController from "../../../../../flight/components/Common/FormComponents/TextAreaInputController";
import CustomTable from "../../../../../flight/components/Common/TableComponents/CustomTable";
import PageTitle from "../../../../../flight/components/SharedLayouts/PageTitle";

const dummyData = [
  {
    id: 1,
    responseDate: "2023-11-01",
    responseText: "Dummy Response 1",
    nextReminderDate: "2023-11-11",
    status: "Active",
  },
  {
    id: 2,
    responseDate: "2023-11-02",
    responseText: "Dummy Response 2",
    nextReminderDate: "2023-11-12",
    status: "Inactive",
  },
  {
    id: 3,
    responseDate: "2023-11-03",
    responseText: "Dummy Response 3",
    nextReminderDate: "2023-11-13",
    status: "Active",
  },
  {
    id: 4,
    responseDate: "2023-11-04",
    responseText: "Dummy Response 4",
    nextReminderDate: "2023-11-14",
    status: "Inactive",
  },
  {
    id: 5,
    responseDate: "2023-11-05",
    responseText: "Dummy Response 5",
    nextReminderDate: "2023-11-15",
    status: "Active",
  },
];

const InquiryRequestResponse = () => {
  const { control } = useForm();

  const formInputs = [
    {
      name: "customerName",
      inputProps: {
        readOnly: true,
      },
    },
    {
      name: "customerEmail",
      inputProps: {
        readOnly: true,
      },
    },
    {
      name: "customerPhone",
      inputProps: {
        readOnly: true,
      },
    },
    {
      name: "destinationCountry",
      controller: ReactSelectInputController,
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
        readOnly: true,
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
      name: "attachment",
      controller: FilePickerController,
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
      field: "responseText",
    },
    {
      field: "nextReminderDate",
    },
    {
      field: "status",
    },
  ];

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
          <SimpleFormBuilder
            isSingleList
            control={control}
            formInputs={formInputs}
            onFormSubmit={console.log}
          />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Inquiry History List</h4>
        </div>
        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={dummyData}
            // tableLoading={allOrganizationsLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default InquiryRequestResponse;
