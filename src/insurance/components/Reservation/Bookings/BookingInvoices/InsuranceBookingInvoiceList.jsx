import React from "react";
import CustomTable from "../../../../../flight/components/Common/TableComponents/CustomTable";
import {
  dateFormatter,
  timeFormatter,
} from "../../../../../utilities/dateFormatter";

const dummyData = [
  {
    id: 1,
    generatedOn: "2023-11-01",
    generatedBy: "John Doe",
    invoiceNumber: "INV001",
    costComponent: "Labor",
    remarks: "Lorem ipsum dolor sit amet",
    amount: "1500",
    paymentStatus: "Paid",
    paidOn: "2023-11-01",
    trxId: "TRX001",
    paymentGatewayName: "PayPal",
  },
  {
    id: 2,
    generatedOn: "2023-11-02",
    generatedBy: "Jane Smith",
    invoiceNumber: "INV002",
    costComponent: "Materials",
    remarks: "Consectetur adipiscing elit",
    amount: "2000",
    paymentStatus: "Pending",
    paidOn: "",
    trxId: "TRX002",
    paymentGatewayName: "Stripe",
  },
  {
    id: 3,
    generatedOn: "2023-11-03",
    generatedBy: "Bob Johnson",
    invoiceNumber: "INV003",
    costComponent: "Equipment",
    remarks:
      "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua",
    amount: "1800",
    paymentStatus: "Pending",
    paidOn: "",
    trxId: "TRX003",
    paymentGatewayName: "Square",
  },
  {
    id: 4,
    generatedOn: "2023-11-04",
    generatedBy: "Alice Williams",
    invoiceNumber: "INV004",
    costComponent: "Services",
    remarks: "Ut enim ad minim veniam",
    amount: "2500",
    paymentStatus: "Paid",
    paidOn: "2023-11-04",
    trxId: "TRX004",
    paymentGatewayName: "Stripe",
  },
  {
    id: 5,
    generatedOn: "2023-11-05",
    generatedBy: "Eva Davis",
    invoiceNumber: "INV005",
    costComponent: "Consulting",
    remarks:
      "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur",
    amount: "3000",
    paymentStatus: "Paid",
    paidOn: "2023-11-05",
    trxId: "TRX005",
    paymentGatewayName: "PayPal",
  },
];

const InsuranceBookingInvoiceList = () => {
  const columns = [
    {
      field: "generatedOn",
      headerClasses: "w-10",
      headerName: (
        <>
          Generated <br /> on
        </>
      ),
      renderCell: ({ value }) => (
        <>
          {dateFormatter(value)} <br />
          {timeFormatter(value)}
        </>
      ),
    },
    {
      field: "generatedBy",
      headerName: (
        <>
          Generated <br /> by
        </>
      ),
    },
    {
      field: "invoiceNumber",
      headerName: (
        <>
          Invoice <br /> Number
        </>
      ),
    },
    {
      field: "costComponent",
      headerName: (
        <>
          Cost <br /> Component
        </>
      ),
    },
    {
      field: "remarks",
    },
    {
      field: "amount",
      headerName: (
        <>
          Invoice <br /> Amount <br /> (BDT)
        </>
      ),
      renderCell: ({ value }) => value?.toLocaleString("en-IN") ?? 0,
    },
    {
      field: "paymentStatus",
      headerName: (
        <>
          Payment <br /> Status
        </>
      ),
    },
    {
      field: "paidOn",
      headerName: (
        <>
          Paid <br /> on
        </>
      ),
      renderCell: ({ value }) =>
        !!value && (
          <>
            {dateFormatter(value)} <br />
            {timeFormatter(value)}
          </>
        ),
    },
    {
      field: "trxId",
      headerName: <>Trx ID</>,
    },
    {
      field: "paymentGatewayName",
      headerName: <>PGW</>,
    },
    {
      field: "action",
      headerClasses: "text-center sticky-col-right",
      bodyClasses: "text-center sticky-col-right",
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            className="btn btn-info shadow btn-xs sharp me-1"
            title="Edit"
          >
            <i className="fas fa-edit"></i>
          </button>
          <button
            className="btn btn-success shadow btn-xs sharp me-1"
            title="Print"
          >
            <i className="fas fa-print"></i>
          </button>
          <button
            className="btn btn-warning shadow btn-xs sharp me-1"
            title="Email"
          >
            <i className="fas fa-envelope"></i>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Invoice List</h4>

        <button className="btn btn-secondary rounded-pill">
          Generate New Invoice
        </button>
      </div>
      <div className="card-body">
        <div className="table-container">
          <CustomTable
            columns={columns}
            data={dummyData}
            // tableLoading={allInvoicesLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default InsuranceBookingInvoiceList;
