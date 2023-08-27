import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { Fragment, useState } from "react";
import { AiFillMail, AiFillPrinter } from "react-icons/ai";
import CustomTable from "../../../Common/TableComponents/CustomTable";
import DownloadInvoice from "./Popups/DownloadInvoice";
import SendInvoiceEmail from "./Popups/SendInvoiceEmail";

const InvoiceRegistryTable = ({ bookingId = null }) => {
  const [invoiceForDownload, setInvoiceForDownload] = useState(null);
  const [invoiceForEmail, setInvoiceForEmail] = useState(null);

  const {
    data: { data: allInvoices = [] } = {},
    isLoading: allInvoicesLoading,
  } = useQuery([`/api/AllTicket/GetInvoiceRegistry/${bookingId}`]);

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
      renderCell: ({ value }) => (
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
            onClick={() => setInvoiceForDownload(row)}
          >
            <AiFillPrinter className="cusotom-icon" />
          </button>
          <button
            className="btn p-0"
            title="Mail Invoice"
            onClick={() => setInvoiceForEmail(row)}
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
      {!!invoiceForDownload && (
        <DownloadInvoice
          open={!!invoiceForDownload}
          handleClose={() => setInvoiceForDownload(null)}
          invoiceData={invoiceForDownload}
        />
      )}

      {/* Email Invoice Confirm Modal */}
      {!!invoiceForEmail && (
        <SendInvoiceEmail
          open={!!invoiceForEmail}
          handleClose={() => setInvoiceForEmail(null)}
          invoiceData={invoiceForEmail}
          bookingId={bookingId}
        />
      )}
    </Fragment>
  );
};

export default InvoiceRegistryTable;
