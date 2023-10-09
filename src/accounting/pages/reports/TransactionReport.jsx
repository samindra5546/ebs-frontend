import React from "react";
import { API } from "../../api/endpoints";
import CreateTransactionReport from "../../components/reports/create-transactions-report";

function TransactionReport() {
  // console.log(errors, 'errors')

  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">Transaction Report</div>
            <CreateTransactionReport fields={fields} />
          </div>
        </div>
      </div>
    </div>
  );
}

const fields = [
  {
    id: 1,
    type: "radioGroup",
    name: "postingStatus",
    title: "Posting Status",
    dataLabel: "label",
    dataValue: "value",
    options: [
      {
        value: "pv",
        label: "Posting Voucher",
      },
      {
        value: "uv",
        label: "Unposted Voucher",
      },
      {
        value: "",
        label: "Both",
      },
    ],
  },
  {
    id: 2,
    dataLabel: "label",
    dataValue: "value",
    type: "checkboxGroup",
    name: "pageWiseVoucher",
    title: "Option",
    options: [
      {
        label: "Page-Wise Voucher",
      },
    ],
  },

  {
    id: 3,
    dataLabel: "label",
    dataValue: "value",
    type: "radioGroup",
    name: "postingType",
    title: "Posting Type",
    options: [
      {
        value: "mp",
        label: "Manual Posted",
      },
      {
        value: "ap",
        label: "Auto Posted",
      },
      {
        value: "",
        label: "Both",
      },
    ],
  },

  {
    id: 4,
    label: "Entry User",
    name: "entryUser",
    title: "Entry User",
    type: "dropdown",
    placeholder: "Select User",
    asyncOptionsUrl: API.GetDropdownForUsers,
    dataLabel: "name",
    dataValue: "id",
  },
  {
    id: 5,
    name: "TXNBase",
    title: "Txn Base",
    options: [
      {
        label: "Subsidiary GL Code",
        name: "accountId",
        placeholder: "Enter Subsidiary GL Code",
        type: "autocomplete",
        inputDisable: true,
        dataLabel: "accountNo",
        dataValue: "id",
      },
      {
        label: "Subsidiary GL Name",
        name: "subsidiaryGLName",
        type: "text",
        placeholder: "Subsidiary GL Name",
        disabled: true,
      },
      {
        label: "Transaction No From",
        name: "TransactionNoFrom",
        type: "text",
        placeholder: "Enter Transaction No From",
        required: true,
      },
      {
        label: "Transaction No To",
        name: "TransactionNoTo",
        type: "text",
        placeholder: "Transaction No To",
        required: true,
      },
    ],
  },

  {
    id: 6,
    name: "DateFilter",
    title: "Date Filter",
    options: [
      {
        label: "From",
        name: "From",
        type: "date",
        placeholder: "Select To Date",
      },
      {
        label: "To",
        name: "To",
        type: "date",
        placeholder: "Select To Date",
      },
    ],
    radiogroup: {
      name: "radio",
      type: "radioGroup",
      dataLabel: "label",
      dataValue: "value",
      options: [
        {
          value: "7",
          label: "value Date",
        },
        {
          value: "8",
          label: "Transaction Date",
        },
        {
          value: "",
          label: "None",
        },
      ],
    },
  },
];

export default TransactionReport;
