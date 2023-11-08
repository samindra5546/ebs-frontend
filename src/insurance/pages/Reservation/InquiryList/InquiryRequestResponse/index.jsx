import React from "react";
import { useForm } from "react-hook-form";
import DatePickerController from "../../../../../flight/components/Common/FormComponents/DatePickerController";
import FilePickerController from "../../../../../flight/components/Common/FormComponents/FilePickerController";
import ReactSelectInputController from "../../../../../flight/components/Common/FormComponents/ReactSelectInputController";
import SelectInputController from "../../../../../flight/components/Common/FormComponents/SelectInputController";
import SimpleFormBuilder from "../../../../../flight/components/Common/FormComponents/SimpleFormBuilder";
import PageTitle from "../../../../../flight/components/SharedLayouts/PageTitle";
import TextAreaInputController from "../../../../../flight/components/Common/FormComponents/TextAreaInputController";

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
          <div className="form-validation">
            <SimpleFormBuilder
              isSingleList
              control={control}
              formInputs={formInputs}
              onFormSubmit={console.log}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default InquiryRequestResponse;
