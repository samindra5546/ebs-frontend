import React from "react";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import { API } from "../../api/endpoints";
import CreateFinancialReport from "../../components/reports/CreateFinancialReport";
import { BREADCRUMB_TEXT } from "../../utils/breadcrumbText";

// Breadcrumb text
const { REPORT_TITLE_TXT, FINANCE_TXT } = BREADCRUMB_TEXT.report;

function FinancialReport() {
  return (
    <div>
      <PageTitle
        activeMenu={FINANCE_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={FINANCE_TXT}
      />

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
        name: "branchId",
        type: "dropdown",
        asyncOptionsUrl: API.Branchdropdownyear,
        placeholder: "All Branch",
        dataLabel: "code",
        dataValue: "id",
        required: true,
      },
      {
        label: "Branch Name",
        name: "branchName",
        type: "labelText",
        disabled: true,
      },
    ],
  },
  {
    id: 6,
    type: "radioGroup",
    name: "dateFilter",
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
];
export default FinancialReport;
