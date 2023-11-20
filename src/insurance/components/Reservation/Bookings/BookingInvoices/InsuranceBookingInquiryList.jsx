import React from "react";
import CustomTable from "../../../../../flight/components/Common/TableComponents/CustomTable";

const dummyData = [
  {
    id: 1,
    requestId: "12345",
    paymentDate: "2023-10-04",
    paymentSource: "Credit Card",
    reference: "INV-12345",
    paymentAmount: 100.0,
    totalPaid: 100.0,
    status: "Paid",
  },
  {
    id: 2,
    requestId: "67890",
    paymentDate: "2023-10-11",
    paymentSource: "Bank Transfer",
    reference: "INV-67890",
    paymentAmount: 50.0,
    totalPaid: 50.0,
    status: "Paid",
  },
  {
    id: 3,
    requestId: "09876",
    paymentDate: "2023-10-18",
    paymentSource: "PayPal",
    reference: "INV-09876",
    paymentAmount: 200.0,
    totalPaid: 200.0,
    status: "Paid",
  },
  {
    id: 4,
    requestId: "45612",
    paymentDate: "2023-10-25",
    paymentSource: "Cash",
    reference: "INV-45612",
    paymentAmount: 150.0,
    totalPaid: 150.0,
    status: "Paid",
  },
  {
    id: 5,
    requestId: "32158",
    paymentDate: "2023-10-31",
    paymentSource: "Check",
    reference: "INV-32158",
    paymentAmount: 100.0,
    totalPaid: 100.0,
    status: "Paid",
  },
];

const InsuranceBookingInquiryList = () => {
  const columns = [
    {
      field: "id",
      headerName: "SL",
    },
    {
      field: "requestId",
    },
    {
      field: "paymentDate",
    },
    {
      field: "paymentSource",
    },
    {
      field: "reference",
    },
    {
      field: "paymentAmount",
    },
    {
      field: "totalPaid",
    },
    {
      field: "status",
    },
  ];

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Booking Inquiry History List</h4>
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

export default InsuranceBookingInquiryList;
