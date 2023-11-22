import React, { useRef, useState } from "react";
import { Table } from "react-bootstrap";
import { BsFiletypePdf } from "react-icons/bs";
import { SiMicrosoftexcel } from "react-icons/si";
import { useLocation } from "react-router-dom";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import { dateFormatter } from "../../../utilities/dateFormatter";
import { exportPdfAndSaveAsync } from "../../../utilities/exportPdfUtils";
import { API } from "../../api/endpoints";
import CommonTable from "../../components/common/CommonTable";
import CommonTooltip from "../../components/common/CommonTooltip";
import useGET from "../../hooks/use-get.hook";
import { BREADCRUMB_TEXT } from "../../utils/breadcrumbText";
import { exportToExcel } from "../../utils/exportToExcel";

const formatter = new Intl.NumberFormat("en-US", {
  style: "decimal",
  currency: "BDT",
});

const { REPORT_TITLE_TXT, LEDGER_PREVIEW_TXT } = BREADCRUMB_TEXT.report;

const LedgerReportPreview = () => {
  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();
  const reportRef = useRef();
  // Access search parameters from the location object
  const searchParams = new URLSearchParams(location.search);
  const queryParams = {};
  for (const [key, value] of searchParams.entries()) {
    queryParams[key] = value;
  }
  console.log(queryParams, "queryParams");
  const {
    data,
    isLoading: ChartDataLoading,
    isError,
    error,
    refetch,
  } = useGET(
    API.GetLedgerReports,
    queryParams,
    Boolean(Object.values(queryParams).length),
  );

  console.log(data);

  const headingsLedgerReports = [
    {
      label: "TXN Date",
      className: "w-auto",
      key: "transactionDate",
      render: (value) => dateFormatter(value),
    },
    {
      label: "Value Date",
      className: "w-auto",
      key: "valueDate",
      render: (value) => dateFormatter(value),
    },
    {
      label: "TXN No",
      className: "w-auto text-end",
      key: "transNo",
    },
    {
      label: "Account No",
      className: "w-auto text-end",
      key: "accountNo",
    },
    { label: "Account Name", className: "w-auto", key: "accName" },
    {
      label: "Dr Amount",
      className: "w-auto",
      key: "transactionAmount",
      render: (value) => (value > 0 ? value : 0),
    },
    {
      label: "Cr Amount",
      className: "w-auto",
      key: "transactionAmount",
      render: (value) => (value < 0 ? Math.abs(value) : 0),
    },
    { label: "Balance", className: "w-auto", key: "runningBalance" },
  ];
  console.log(data?.data);
  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      console.log(obj);
      return {
        "TXN Date": dateFormatter(obj?.transactionDate),
        "Value Date": dateFormatter(obj?.valueDate),
        "TXN No.": obj?.transNo,
        "Account No.": obj?.accountNo,
        "Account Name": obj?.accName,
        "Dr. Amount":
          obj?.transactionAmount > 0
            ? formatter.format(obj?.transactionAmount)
            : 0,
        "Cr. Amount":
          obj?.transactionAmount < 0
            ? formatter.format(Math.abs(obj?.transactionAmount))
            : 0,
        Balance: obj?.runningBalance,
      };
    };
    exportToExcel(
      data?.data,
      "Ledger Report",
      setIsLoading,
      transformProperties,
    );
  };

  return (
    <div>
      <PageTitle
        activeMenu={LEDGER_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={LEDGER_PREVIEW_TXT}
      />

      <div className="p-5 bg-white rounded">
        <div className="d-flex justify-content-end gap-2 mb-2 me-3">
          <CommonTooltip text={"PDF"}>
            <button
              onClick={() =>
                exportPdfAndSaveAsync(reportRef, "Transaction Report")
              }
              className={`btn btn-success shadow sharp me-1`}
              disabled={isLoading}
            >
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>

          <CommonTooltip text={"Excel"}>
            <button
              onClick={handleExportExcel}
              className={`btn btn-info shadow sharp me-1`}
              disabled={isLoading}
            >
              <SiMicrosoftexcel className="fs-3" />
            </button>
          </CommonTooltip>
        </div>

        <div ref={reportRef} className="bg-white rounded px-3 py-4">
          <Table className=" table-hover table-responsive">
            <thead className="thead-white "></thead>
            <thead>
              <tr className="fs-4 fw-bold text-center">
                <td colSpan={6} className="text-center">
                  Subsidiary GL Wise Details Ledger Report
                </td>
              </tr>

              <tr className="  ">
                <td className="p-2  text-start">
                  Branch Code: {data?.data[0]?.branchCode}
                </td>
                <td className="p-2  text-center ml-2">
                  Account No: {data?.data[0]?.accountNo}{" "}
                </td>
                <td className="p-2  text-end">
                  {" "}
                  Previous Amount:{" "}
                  {data?.data[0]?.previousAmount
                    ? Math.abs(data?.data[0]?.previousAmount)
                    : 0}
                </td>
              </tr>

              <tr className=" ">
                <td className="p-2  text-start">
                  Branch Name: {data?.data[0]?.branchName}
                </td>
                <td className="p-2  text-center">
                  Account Name: {data?.data[0]?.accName}
                </td>
                <td className="p-2 text-end ">
                  Date Range: {queryParams?.fromDate}-{queryParams?.toDate}
                </td>
              </tr>
            </thead>
          </Table>
          {data?.data?.length > 0 && (
            <div>
              <CommonTable
                headings={headingsLedgerReports}
                data={data?.data}
                page={0}
                disablePagination={true}
                size={0}
              ></CommonTable>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LedgerReportPreview;
