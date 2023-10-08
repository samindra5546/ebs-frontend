import React, { useRef, useState } from "react";
import { Table } from "react-bootstrap";
import { BsFiletypePdf } from "react-icons/bs";
import { SiMicrosoftexcel } from "react-icons/si";
import { useLocation } from "react-router-dom";
import { dateFormatter } from "../../../utilities/dateFormatter";
import { exportPdfAndSaveAsync } from "../../../utilities/exportPdfUtils";
import { API } from "../../api/endpoints";
import useGET from "../../hooks/use-get.hook";
import { exportToExcel } from "../../utils/exportToExcel";
import CommonTooltip from "../common/CommonTooltip";

const formatter = new Intl.NumberFormat("en-US", {
  style: "decimal",
  currency: "BDT",
});

const TrailBalancePreview = () => {
  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();
  const reportRef = useRef();
  // Access search parameters from the location object
  const searchParams = new URLSearchParams(location.search);
  const queryParams = {};
  for (const [key, value] of searchParams.entries()) {
    queryParams[key] = value;
  }
  const {
    data,
    isLoading: ChartDataLoading,
    isError,
    error,
    refetch,
  } = useGET(
    API.GetTrailBalance,
    queryParams,
    Boolean(Object.values(queryParams).length),
  );

  const renderRows = (items, level = 0) => {
    return items?.map((item) => {
      return (
        <React.Fragment key={item.accountNo}>
          <tr
            style={{
              background: `${level === 0 ? "#e1e1e3" : "none"} `,
            }}
          >
            <td
              style={{
                paddingLeft: `${level * 10}px`,
                margin: "8px",
              }}
            >
              <span
                className={`p-2 ${
                  item?.trailBalanceTrees?.length ? "fw-bold" : ""
                }`}
              >
                {item.accountName} ({item.accountNo})
              </span>
            </td>
            <td
              className={`p-2 text-end ${
                item?.trailBalanceTrees?.length ? "fw-bold" : ""
              }`}
            >
              {item?.parentAccountBalance > 0
                ? formatter.format(item.parentAccountBalance)
                : 0}
            </td>
            <td
              className={`p-2 text-end ${
                item?.trailBalanceTrees?.length ? "fw-bold" : ""
              }`}
            >
              {item.parentAccountBalance < 0
                ? formatter.format(Math.abs(item.parentAccountBalance))
                : 0}
            </td>
          </tr>
          {item.trailBalanceTrees &&
            renderRows(item.trailBalanceTrees, level + 1)}
        </React.Fragment>
      );
    });
  };

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      return {
        "Account No": obj?.accountNo,
        "Account Name": obj?.accountName,
        "Dr. Amount":
          obj?.parentAccountBalance > 0
            ? formatter.format(obj?.parentAccountBalance)
            : 0,
        "Cr. Amount":
          obj?.parentAccountBalance < 0
            ? formatter.format(Math.abs(obj?.parentAccountBalance))
            : 0,
      };
    };
    exportToExcel(
      data?.data?.chartofAccountTree,
      "Trail Balance Report",
      setIsLoading,
      transformProperties,
    );
  };
  return (
    <div className="p-5 bg-white rounded ">
      <div className="d-flex justify-content-end gap-2 mb-2 me-3">
        <CommonTooltip text={"PDF"}>
          <button
            onClick={() =>
              exportPdfAndSaveAsync(reportRef, "Trail Balance Preview")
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
      <div
        // style={{ width: "210mm" }}
        ref={reportRef}
        className="bg-white rounded px-3 py-4"
      >
        <Table className=" table-hover table-responsive">
          <thead className="thead-white "></thead>
          <thead className="thead-primary">
            <tr className="fs-4 fw-bold text-center">
              <td colSpan={3} className="text-center">
                Trail Balance Report
              </td>
            </tr>
            <tr className="fs-4 fw-bold text-center">
              <td colSpan={3} className="text-center">
                {dateFormatter(queryParams?.fromDate)}
                &emsp; To &emsp;
                {dateFormatter(queryParams?.toDate)}
              </td>
            </tr>
            <tr>
              <th className="p-2">Account Information</th>
              <th className="p-2 text-end">Dr. Amount</th>
              <th className="p-2 text-end">Cr. Amount</th>
            </tr>
          </thead>
          <tbody>
            {renderRows(data?.data?.chartofAccountTree)}
            {data?.data?.chartofAccountTree &&
              !data?.data?.chartofAccountTree.length && (
                <tr className="text-center text-danger">
                  <td colSpan={3}>No Data Available</td>
                </tr>
              )}
            <tr>
              <td className="text-end fw-bold" colSpan={1}>
                Total Amount
              </td>
              <td className="p-2 text-end fw-bold">
                {formatter.format(data?.data?.drAmmount)}
              </td>
              <td className="p-2 text-end fw-bold">
                {formatter.format(data?.data?.crAmmount)}
              </td>
            </tr>
          </tbody>
        </Table>
      </div>
    </div>
  );
};

// const data = {
//   message: null,
//   data: [
//     {
//       accountNo: "10000",
//       accountName: "Asset",
//       parentAccountNo: null,
//       parentAccountBalance: 5150,
//       trailBalanceTrees: [
//         {
//           accountNo: "206100000001154",
//           accountName: "Green University 01",
//           parentAccountNo: null,
//           parentAccountBalance: -2700,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "10002",
//           accountName: "Fixed Asset",
//           parentAccountNo: null,
//           parentAccountBalance: 6950,
//           trailBalanceTrees: [
//             {
//               accountNo: "206100020002366",
//               accountName: "kkk",
//               parentAccountNo: null,
//               parentAccountBalance: 0,
//               trailBalanceTrees: null,
//             },
//             {
//               accountNo: "206110020004013",
//               accountName: "Land",
//               parentAccountNo: null,
//               parentAccountBalance: -3301,
//               trailBalanceTrees: null,
//             },
//             {
//               accountNo: "206110020006057",
//               accountName: "Building",
//               parentAccountNo: null,
//               parentAccountBalance: 9751,
//               trailBalanceTrees: null,
//             },
//             {
//               accountNo: "18741",
//               accountName: "Fixed Asset GL Test for MaskingUnMasking",
//               parentAccountNo: null,
//               parentAccountBalance: 500,
//               trailBalanceTrees: [
//                 {
//                   accountNo: "206187410007413",
//                   accountName:
//                     "Fixed Asset Sub GL Test for Masking Unmasking con",
//                   parentAccountNo: null,
//                   parentAccountBalance: 500,
//                   trailBalanceTrees: null,
//                 },
//               ],
//             },
//           ],
//         },
//         {
//           accountNo: "10009",
//           accountName: "TestGLCode5digit",
//           parentAccountNo: null,
//           parentAccountBalance: 0,
//           trailBalanceTrees: [
//             {
//               accountNo: "11000",
//               accountName: "mmmmmmm",
//               parentAccountNo: null,
//               parentAccountBalance: 0,
//               trailBalanceTrees: null,
//             },
//           ],
//         },
//         {
//           accountNo: "11414",
//           accountName: "Asset Management 01",
//           parentAccountNo: null,
//           parentAccountBalance: 0,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "12351",
//           accountName: "Asset 7070",
//           parentAccountNo: null,
//           parentAccountBalance: 0,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "14744",
//           accountName: "Asset 7070",
//           parentAccountNo: null,
//           parentAccountBalance: 900,
//           trailBalanceTrees: [
//             {
//               accountNo: "206147440007473",
//               accountName: "Asset Sub GL 7070",
//               parentAccountNo: null,
//               parentAccountBalance: 900,
//               trailBalanceTrees: null,
//             },
//           ],
//         },
//         {
//           accountNo: "15451",
//           accountName: "Asset Test 01",
//           parentAccountNo: null,
//           parentAccountBalance: 0,
//           trailBalanceTrees: null,
//         },
//       ],
//     },
//     {
//       accountNo: "20000",
//       accountName: "Liability",
//       parentAccountNo: null,
//       parentAccountBalance: -6000,
//       trailBalanceTrees: [
//         {
//           accountNo: "206200000007415",
//           accountName: "GL Code Mapping Test 01",
//           parentAccountNo: null,
//           parentAccountBalance: -900,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "206220000002096",
//           accountName: "Wage Payable",
//           parentAccountNo: null,
//           parentAccountBalance: 0,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "206220000003013",
//           accountName: "Interest Payable",
//           parentAccountNo: null,
//           parentAccountBalance: -400,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "20001",
//           accountName: "Current Liabilities",
//           parentAccountNo: null,
//           parentAccountBalance: -4700,
//           trailBalanceTrees: [
//             {
//               accountNo: "206220010003030",
//               accountName: "Mortgage Loan Payable",
//               parentAccountNo: null,
//               parentAccountBalance: -4700,
//               trailBalanceTrees: null,
//             },
//           ],
//         },
//       ],
//     },
//     {
//       accountNo: "30000",
//       accountName: "Income",
//       parentAccountNo: null,
//       parentAccountBalance: -350,
//       trailBalanceTrees: [
//         {
//           accountNo: "206330000002084",
//           accountName: "Service Revenues",
//           parentAccountNo: null,
//           parentAccountBalance: -350,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "30001",
//           accountName: "Other Income",
//           parentAccountNo: null,
//           parentAccountBalance: 0,
//           trailBalanceTrees: null,
//         },
//       ],
//     },
//     {
//       accountNo: "40000",
//       accountName: "Expense",
//       parentAccountNo: null,
//       parentAccountBalance: 1200,
//       trailBalanceTrees: [
//         {
//           accountNo: "206440000001019",
//           accountName: "Salaries Expense",
//           parentAccountNo: null,
//           parentAccountBalance: -100,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "206440000002054",
//           accountName: "Wage Expense",
//           parentAccountNo: null,
//           parentAccountBalance: 1300,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "206440000002063",
//           accountName: "Supplies Expense",
//           parentAccountNo: null,
//           parentAccountBalance: -1300,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "206440000002072",
//           accountName: "Adversting",
//           parentAccountNo: null,
//           parentAccountBalance: 1300,
//           trailBalanceTrees: null,
//         },
//         {
//           accountNo: "40001",
//           accountName: "General Expense",
//           parentAccountNo: null,
//           parentAccountBalance: 0,
//           trailBalanceTrees: [
//             {
//               accountNo: "42000",
//               accountName: "expense delete",
//               parentAccountNo: null,
//               parentAccountBalance: 0,
//               trailBalanceTrees: null,
//             },
//           ],
//         },
//       ],
//     },
//   ],
// };
export default TrailBalancePreview;
