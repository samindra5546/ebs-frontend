import React from "react";
import CreateLedgerReport from "../../components/reports/create-ledger-report";

const LedgerReport = () => {
  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">Ledger Report</div>
            <CreateLedgerReport fields={fields} />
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
    name: "DateFilter",
    title: "Date Filter",
    dataLabel: "label",
    dataValue: "value",
    options: [
      {
        value: "vd",
        label: "Value Date",
      },
      {
        value: "td",
        label: "Transaction Date",
      },
    ],
  },

  {
    id: 2,
    dataLabel: "label",
    dataValue: "value",
    type: "radioGroup",
    name: "GLType",
    title: "GLType",
    options: [
      {
        value: "p",
        label: "Parent Gl",
      },
      {
        value: "c",
        label: "Subsiriary Gl",
      },
    ],
  },

  {
    id: 3,
    name: "GlDetails",
    title: "GL Details",
    options: [
      {
        label: "Account Number",
        name: "AccountNumber",
        placeholder: "Enter Account Number",
        type: "autocomplete",
        inputDisable: true,
        dataLabel: "accountNo",
        dataValue: "accountNo",
      },
      {
        label: "Account Name",
        name: "AccountName",
        type: "text",
        disabled: true,
        // placeholder: "Subsidary GL Name",
      },
    ],
  },

  {
    id: 4,
    name: "DateRange",
    title: "Date Range",
    options: [
      {
        label: "From Date",
        name: "fromDate",
        type: "date",
        placeholder: "Select From Date",
        // required: true,
      },
      {
        label: "To Date",
        name: "toDate",
        type: "date",
        placeholder: "Select To Date",
      },
    ],
  },
];

export default LedgerReport;
