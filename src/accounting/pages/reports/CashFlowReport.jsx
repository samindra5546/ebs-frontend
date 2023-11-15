import React from "react";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import { API } from "../../api/endpoints";
import CreateCashFlowReport from "../../components/reports/CreateCashFlowReport";
import { BREADCRUMB_TEXT } from "../../utils/breadcrumbText";
import { FORM_TEXTS } from "../../utils/formText";

const { CASHFLOW_TXT, REPORT_TITLE_TXT } = BREADCRUMB_TEXT.report;

function CashFlowReport() {
  return (
    <div>
      <PageTitle
        activeMenu={CASHFLOW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={CASHFLOW_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">{FORM_TEXTS.CASHFLOW} Report</div>
            <CreateCashFlowReport fields={fields} />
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
    name: "reportType",
    title: "Report Type",
    dataLabel: "label",
    dataValue: "value",
    options: [
      {
        value: "DM",
        label: "Direct Method",
      },
      {
        value: "IM",
        label: "Indirect Method",
      },
    ],
  },

  {
    id: 2,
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
    id: 3,
    name: "BranchSelection",
    title: "Branch Selection",
    options: [
      {
        label: "Branch Code",
        name: "BranchId",
        type: "dropdown",
        asyncOptionsUrl: API.Branchdropdownyear,
        placeholder: "All Branch",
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
];
export default CashFlowReport;
