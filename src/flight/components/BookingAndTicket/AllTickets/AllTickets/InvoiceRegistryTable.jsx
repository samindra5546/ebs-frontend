import { useState } from 'react';
import { AiFillEdit, AiFillMail, AiFillPrinter } from 'react-icons/ai';
import { useParams } from 'react-router-dom';
import PermissionWrapper from '../../../../../common/components/AuthorizationComponents/PermissionWrapper';
import {
  dateFormatter,
  timeFormatter
} from '../../../../../utilities/dateFormatter';
import CustomTable from '../../../Common/TableComponents/SimpleTableBuilder';
import EditCustomInvoice from './AllTicketInvoice/EditCustomInvoice';
import EditReIssuedInvoice from './AllTicketInvoice/EditReIssuedInvoice';
import EditRefundedInvoice from './AllTicketInvoice/EditRefundedInvoice';
import DownloadInvoice from './Popups/DownloadInvoice';
import SendInvoiceEmail from './Popups/SendInvoiceEmail';

const TicketVoidStatus = 8;
const TicketRefundedStatus = 10;

const NotEditableStatuses = [TicketVoidStatus, TicketRefundedStatus];

const InvoiceType = {
  TicketIssue: 1,
  Reissue: 2,
  Refund: 3,
  Custom: 4
};

const generateInvActionComponentCode = (typeId, actionId) => {
  if (!typeId && !actionId) return '';

  switch (typeId) {
    case InvoiceType.TicketIssue:
      return `FltInv11${actionId}`;
    case InvoiceType.Reissue:
      return `FltInv12${actionId}`;
    case InvoiceType.Refund:
      return `FltInv13${actionId}`;
    case InvoiceType.Custom:
      return `FltInv14${actionId}`;
    default:
      return '';
  }
};

const InvoiceRegistryTable = ({
  ticketData = {},
  allInvoicesLoading = false,
  allInvoices = [],
  refetchAllInvoices
}) => {
  const [invoiceForDownloadId, setInvoiceForDownloadId] = useState(null);
  const [invoiceForEmailId, setInvoiceForEmailId] = useState(null);
  const [invoiceTypeId, setInvoiceTypeId] = useState(null);
  const [invoiceId, setInvoiceId] = useState(null);
  const { parentMenu = '' } = useParams();

  const actionEnabled =
    [
      'escalated-tickets',
      'failed-auto-tickets',
      'refund-requests',
      'reissue-requests',
      'all-tickets'
    ].includes(parentMenu) &&
    !NotEditableStatuses.includes(ticketData?.bookingFinalStatus);

  const columns = [
    {
      field: 'generatedOn',
      headerClasses: 'w-10',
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
      )
    },
    {
      field: 'generatedBy',
      headerName: (
        <>
          Generated <br /> by
        </>
      )
    },
    {
      field: 'invoiceNumber',
      headerName: (
        <>
          Invoice <br /> Number
        </>
      )
    },
    {
      field: 'costComponent',
      headerName: (
        <>
          Cost <br /> Component
        </>
      )
    },
    {
      field: 'remarks'
    },
    {
      field: 'amount',
      headerName: (
        <>
          Invoice <br /> Amount
        </>
      ),
      renderCell: ({ value }) => value?.toLocaleString('en-IN') ?? 0
    },
    {
      field: 'paymentStatus',
      headerName: (
        <>
          Payment <br /> Status
        </>
      )
    },
    {
      field: 'paidOn',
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
        )
    },
    {
      field: 'trxId',
      headerName: <>Trx ID</>
    },
    {
      field: 'paymentGatewayName',
      headerName: <>PGW</>
    },
    {
      field: 'actions',
      headerClasses: 'w-5 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          {!!actionEnabled && (
            <PermissionWrapper
              componentCode={`${generateInvActionComponentCode(row?.invoiceTypeId, 1)}`}>
              <button
                className="btn p-0"
                title="Edit Invoice"
                disabled={!row?.hasInvoiceEditable}
                onClick={() => {
                  setInvoiceId(row.id);
                  setInvoiceTypeId(row?.invoiceTypeId);
                }}>
                <AiFillEdit className="cusotom-icon" />
              </button>
            </PermissionWrapper>
          )}

          <PermissionWrapper
            componentCode={`${generateInvActionComponentCode(row?.invoiceTypeId, 2)}`}>
            <button
              className="btn p-0"
              title="Print Invoice"
              onClick={() => {
                setInvoiceForDownloadId(row?.id);
                setInvoiceTypeId(row?.invoiceTypeId);
              }}>
              <AiFillPrinter className="cusotom-icon" />
            </button>
          </PermissionWrapper>

          <PermissionWrapper
            componentCode={`${generateInvActionComponentCode(row?.invoiceTypeId, 3)}`}>
            <button
              className="btn p-0"
              title="Mail Invoice"
              onClick={() => {
                setInvoiceForEmailId(row?.id);
                setInvoiceTypeId(row?.invoiceTypeId);
              }}>
              <AiFillMail className="cusotom-icon" />
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <>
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
          invoiceTypeId={invoiceTypeId}
        />
      )}

      {/* invoice Edit */}
      {/* re-issued invoice */}
      {!!invoiceId && invoiceTypeId === InvoiceType.Reissue && (
        <EditReIssuedInvoice
          open={!!invoiceId}
          modalClose={() => {
            setInvoiceId(null);
            setInvoiceTypeId(null);
          }}
          bookingInvoiceId={invoiceId}
          setInvoiceId={setInvoiceId}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}
      {/* re-fund invoice */}
      {!!invoiceId && invoiceTypeId === InvoiceType.Refund && (
        <EditRefundedInvoice
          open={!!invoiceId}
          modalClose={() => {
            setInvoiceId(null);
            setInvoiceTypeId(null);
          }}
          bookingInvoiceId={invoiceId}
          setInvoiceId={setInvoiceId}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}
      {/* custom invoice */}
      {!!invoiceId && invoiceTypeId === InvoiceType.Custom && (
        <EditCustomInvoice
          open={!!invoiceId}
          modalClose={() => {
            setInvoiceId(null);
            setInvoiceTypeId(null);
          }}
          bookingInvoiceId={invoiceId}
          setInvoiceId={setInvoiceId}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}
    </>
  );
};

export default InvoiceRegistryTable;
