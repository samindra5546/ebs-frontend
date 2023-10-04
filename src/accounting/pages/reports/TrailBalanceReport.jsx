import React from "react";
import { API } from "../../api/endpoints";
import CreateTrailbalanceReport from "../../components/reports/create-trailbalance-report";

const TrailBalanceReport = () => {
  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">TrialBalanceReport</div>
            <CreateTrailbalanceReport fields={fields} />
          </div>
        </div>
      </div>
    </div>
  );
};

const fields = [
  {
    id: 1,
    type: "radioGroup",
    name: "accType",
    title: "Account Type Details",
    dataLabel: "label",
    dataValue: "value",
    options: [
      {
        value: "p",
        label: "Parent Gl",
      },
      {
        value: "c",
        label: "Subsiriary Gl",
      },
      {
        value: null,
        label: "Both",
      },
    ],
  },

  {
    id: 2,
    type: "radioGroup",
    name: "dateFilter",
    title: "Date Filter",
    dataLabel: "label",
    dataValue: "value",
    options: [
      {
        value: "vd",
        label: "value Date",
      },
      {
        value: "td",
        label: "Transaction Date",
      },
      {
        value: null,
        label: "Both",
      },
    ],
  },

  {
    id: 3,
    type: "radioGroup",
    name: "reportType",
    title: "Report Type",
    dataLabel: "label",
    dataValue: "value",
    options: [
      {
        value: "summary",
        label: "Trail Balance Summary",
      },
      {
        value: "details",
        label: "Trail Balance Details",
      },
    ],
  },

  {
    id: 4,
    name: "Others",
    title: "Others",
    options: [
      {
        type: "checkbox",
        name: "isIgnoreZero",
        text: "Ignore Zero Balance",
      },
      {
        type: "checkbox",
        name: "isIgnoreYear",
        text: "Ignore Year Closing",
      },
    ],
  },
  {
    id: 5,
    name: "BranchSelection",
    title: "Branch Selection",
    options: [
      {
        label: "Branch Code",
        name: "BranchCode",
        type: "dropdown",
        asyncOptionsUrl: API.Branchdropdownyear,
        placeholder: "Enter Branch Code",
        dataLabel: "code",
        dataValue: "id",
        // required: true,
      },
      {
        label: "Branch Name",
        name: "BranchName",
        type: "labelText",
        disabled: true,
      },
    ],
  },

  {
    id: 6,
    name: "DateRange",
    title: "Date Range",
    options: [
      {
        label: "From Date",
        name: "fromDate",
        type: "date",
        placeholder: "Select From Date",
        required: true,
      },
      {
        label: "To Date",
        name: "toDate",
        type: "date",
        placeholder: "Select To Date",
        required: true,
      },
    ],
  },
];

export default TrailBalanceReport;
