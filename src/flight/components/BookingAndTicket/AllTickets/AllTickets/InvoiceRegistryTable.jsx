import moment from "moment";
import { Fragment, useState } from "react";
import { AiFillMail, AiFillPrinter } from "react-icons/ai";
import CustomTable from "../../../Common/TableComponents/CustomTable";
import DownloadInvoice from "./Popups/DownloadInvoice";
import SendInvoiceEmail from "./Popups/SendInvoiceEmail";

const InvoiceRegistryTable = ({
  bookingId = null,
  allInvoicesLoading = false,
  allInvoices = [],
}) => {
  const [invoiceForDownloadId, setInvoiceForDownloadId] = useState(null);
  const [invoiceForEmailId, setInvoiceForEmailId] = useState(null);
  const [invoiceTypeId, setInvoiceTypeId] = useState(null);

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
          {moment(value).format("YYYY-MM-DD")} <br />
          {moment(value).format("HH:mm")}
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
            {moment(value).format("YYYY-MM-DD")} <br />
            {moment(value).format("HH:mm")}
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
      headerClasses: "w-5 text-center",
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            className="btn p-0"
            title="Print Invoice"
            onClick={() => {
              setInvoiceForDownloadId(row?.id);
              setInvoiceTypeId(row?.invoiceTypeId);
            }}
          >
            <AiFillPrinter className="cusotom-icon" />
          </button>
          <button
            className="btn p-0"
            title="Mail Invoice"
            onClick={() => {
              setInvoiceForEmailId(row?.id);
              setInvoiceTypeId(row?.invoiceTypeId);
            }}
          >
            <AiFillMail className="cusotom-icon" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <Fragment>
      <CustomTable
        columns={columns}
        data={allInvoices}
        tableLoading={allInvoicesLoading}
      />

      {/* Download Invoice Confirm Modal */}
      {!!invoiceForDownloadId && (
        <DownloadInvoice
          open={!!invoiceForDownloadId}
          handleClose={() => setInvoiceForDownloadId(null)}
          bookingInvoiceId={invoiceForDownloadId}
          invoiceTypeId={invoiceTypeId}
        />
      )}

      {/* Email Invoice Confirm Modal */}
      {!!invoiceForEmailId && (
        <SendInvoiceEmail
          open={!!invoiceForEmailId}
          handleClose={() => setInvoiceForEmailId(null)}
          bookingInvoiceId={invoiceForEmailId}
          bookingId={bookingId}
          invoiceTypeId={invoiceTypeId}
        />
      )}
    </Fragment>
  );
};

export default InvoiceRegistryTable;
