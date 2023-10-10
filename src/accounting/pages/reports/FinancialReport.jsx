import React from "react";
import { API } from "../../api/endpoints";
import CreateFinancialReport from "../../components/reports/CreateFinancialReport";

function FinancialReport() {
  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">Financial Report</div>
            <CreateFinancialReport fields={fields} />
          </div>
        </div>
      </div>
    </div>
  );
}
const fields = [
  {
    id: 3,
    type: "radioGroup",
    name: "reportType",
    title: "Report Type",
    dataLabel: "label",
    dataValue: "value",
    options: [
      {
        value: "BS",
        label: "Balance Sheet",
      },
      {
        value: "IS",
        label: "Income Statement",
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
        name: "isIgnorClosingYear",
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
        name: "BranchId",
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
export default FinancialReport;
