import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import {
  AiFillEdit,
  AiFillEye,
  AiFillMail,
  AiFillPrinter
} from 'react-icons/ai';
import { BiSolidTrashAlt } from 'react-icons/bi';
import { FaMoneyBillAlt } from 'react-icons/fa';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../../../constants/PermissionComponentCode';
import {
  dateFormatter,
  timeFormatter
} from '../../../../../utilities/dateFormatter';
import flightAPI from '../../../../helpers/flightAPI';
import { deleteConfirmation } from '../../../../helpers/swalConfirmations';
import useFlightUpdate from '../../../../hooks/useFlightUpdate';
import CustomTable from '../../../Common/TableComponents/SimpleTableBuilder';
import { notifyError, notifySuccess } from '../../../SharedLayouts/Toaster';
import EditCustomInvoice from './AllTicketInvoice/EditCustomInvoice';
import EditReIssuedInvoice from './AllTicketInvoice/EditReIssuedInvoice';
import EditRefundedInvoice from './AllTicketInvoice/EditRefundedInvoice';
import AttachmentModal from './Popups/AttcahmentModal';
import BookingIssueETicketReport from './Popups/BookingIssueETicketReport';
import InvoicePreview from './Popups/InvoicePreview';

const TicketVoidStatus = 8;
const TicketRefundedStatus = 10;

const NotEditableStatuses = [TicketVoidStatus, TicketRefundedStatus];

const InvoiceType = {
  TicketIssue: 1,
  Reissue: 2,
  Refund: 3,
  Custom: 4,
  PaymentReverse: 5
};

const getInvoicePrintComponentCode = (typeId) => {
  switch (typeId) {
    case InvoiceType.TicketIssue:
      return FlightComponentCode.IssueInvoicePrint;
    case InvoiceType.Reissue:
      return FlightComponentCode.ReIssueInvoicePrint;
    case InvoiceType.Refund:
      return FlightComponentCode.RefundInvoicePrint;
    case InvoiceType.Custom:
      return FlightComponentCode.CustomInvoicePrint;
    case InvoiceType.PaymentReverse:
      return FlightComponentCode.PaymentReverseInvoicePrint;
    default:
      return '';
  }
};

const getInvoiceMailComponentCode = (typeId) => {
  switch (typeId) {
    case InvoiceType.TicketIssue:
      return FlightComponentCode.IssueInvoiceMail;
    case InvoiceType.Reissue:
      return FlightComponentCode.ReIssueInvoiceMail;
    case InvoiceType.Refund:
      return FlightComponentCode.RefundInvoiceMail;
    case InvoiceType.Custom:
      return FlightComponentCode.CustomInvoiceMail;
    case InvoiceType.PaymentReverse:
      return FlightComponentCode.PaymentReverseInvoiceMail;
    default:
      return '';
  }
};

const getInvoiceEditComponentCode = (typeId) => {
  switch (typeId) {
    case InvoiceType.Reissue:
      return FlightComponentCode.ReIssueInvoiceEdit;
    case InvoiceType.Refund:
      return FlightComponentCode.RefundInvoiceEdit;
    case InvoiceType.Custom:
      return FlightComponentCode.CustomInvoiceEdit;
    case InvoiceType.PaymentReverse:
      return FlightComponentCode.PaymentReverseInvoiceEdit;
    default:
      return '';
  }
};

const InvoiceRegistryTable = ({
  bookingStatuses = {},
  allInvoicesLoading = false,
  allInvoices = [],
  refetchAllInvoices
  // ticketBookingId = null
}) => {
  const [invoiceForPreviewId, setInvoiceForPreviewId] = useState(null);
  const [invoiceTypeId, setInvoiceTypeId] = useState(null);
  const [invoiceId, setInvoiceId] = useState(null);
  const [invoiceBookingId, setInvoiceBookingId] = useState(null);
  const { bookingId = '', parentMenu = '' } = useParams();
  const { pathname } = useLocation();
  const [attcahmentModalShow, setAttachmentModalShow] = useState(false);
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [previewType, setPreviewType] = useState('');
  const onHide = () => setAttachmentModalShow(false);
  const navigate = useNavigate();

  const actionEnabled =
    [
      'escalated-tickets',
      'failed-auto-tickets',
      'refund-requests',
      'reissue-requests',
      'all-tickets'
    ].includes(parentMenu) &&
    !NotEditableStatuses.includes(bookingStatuses?.finalStatus);

  const actionEnabledForPaymentStatus = [
    'reissue-requests',
    'invalid-tickets',
    'invalid-business-tickets'
  ].includes(parentMenu);

  const { mutate: deleteMutation } = useMutation(
    (id) =>
      flightAPI.post(`/api/AllTicket/DeleteInvoiceByPassenger?invoiceId=${id}`),
    {
      onSuccess: () => {
        notifySuccess('Invoice Deleted Successfully');
        refetchAllInvoices();
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const { mutate: revalidateInvoicePaymentStatusMutation } = useFlightUpdate({
    endpoint: `/api/Booking/RevalidateInvoicePaymentStatus`,
    idempotencyKey: bookingId,
    onSuccess: () => {
      if (parentMenu === 'reissue-requests') {
        refetchAllInvoices();
      } else {
        navigate(`/${parentMenu}`);
      }
    }
  });

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
  };

  const handleRevalidateInvoicePaymentStatus = async (id) => {
    if (!id) return;

    const { isConfirmed } = await Swal.fire({
      title: 'Do you want to sent this Booking to Failed Auto Ticket?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });

    if (isConfirmed) {
      revalidateInvoicePaymentStatusMutation({
        invoiceId: id
      });
    }
  };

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
      field: 'paymentMethod',
      headerName: (
        <>
          Payment <br /> Method
        </>
      )
    },
    {
      field: 'paymentGatewayName',
      headerName: (
        <>
          Gateway <br /> Channel
        </>
      )
    },
    {
      field: 'issuingBankName',
      headerName: (
        <>
          Issuing <br /> Bank
        </>
      )
    },
    {
      field: 'bankBinNumber',
      headerName: (
        <>
          BIN <br /> Number
        </>
      )
    },
    {
      field: 'cardNumber',
      headerName: (
        <>
          CARD /<br /> MFS Number
        </>
      )
    },
    {
      field: 'attachmentPath',
      headerName: 'Attachment',
      renderCell: ({ value }) => {
        return value ? (
          <button
            title="Click to see Attachment"
            className="d-flex gap-2 align-items-center bg-transparent"
            onClick={() => {
              setAttachmentModalShow(true);
              setAttachmentUrl(value);
            }}>
            <u>Click to Show</u>
          </button>
        ) : (
          <span>N/A</span>
        );
      }
    },
    {
      field: 'actions',
      headerClasses: 'w-5 text-center sticky-col-right',
      bodyClasses: 'sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={FlightComponentCode.ViewInvoice}>
            <button
              className="btn p-0"
              title="View Invoice"
              disabled={
                !(
                  row?.invoiceTypeId === 2 ||
                  row?.invoiceTypeId === 3 ||
                  row?.invoiceTypeId === 5
                )
              }
              onClick={() => {
                setInvoiceForPreviewId(row?.id);
                setInvoiceTypeId(row?.invoiceTypeId);
              }}>
              <AiFillEye className="cusotom-icon" />
            </button>
          </PermissionWrapper>
          {!!actionEnabled && (
            <PermissionWrapper
              componentCode={getInvoiceEditComponentCode(row?.invoiceTypeId)}>
              {row?.hasInvoiceEditable ? (
                <Link
                  to={`/${pathname?.substring(1)}/update-invoice/${row?.id}?type=${row?.invoiceTypeId}`}>
                  <button
                    className="btn p-0"
                    title="Edit Invoice"
                    disabled={!row?.hasInvoiceEditable}>
                    <AiFillEdit className="cusotom-icon" />
                  </button>
                </Link>
              ) : (
                <button className="btn p-0" title="Edit Invoice" disabled>
                  <AiFillEdit className="cusotom-icon" />
                </button>
              )}
            </PermissionWrapper>
          )}

          <PermissionWrapper
            componentCode={getInvoicePrintComponentCode(row?.invoiceTypeId)}>
            <button
              className="btn p-0"
              title="Print Invoice"
              onClick={() => {
                setPreviewType('invoice');
                setInvoiceId(row?.id);
                setInvoiceTypeId(row?.invoiceTypeId);
                setInvoiceBookingId(row?.bookingId);
              }}>
              <AiFillPrinter className="cusotom-icon" />
            </button>
          </PermissionWrapper>

          <PermissionWrapper
            componentCode={getInvoiceMailComponentCode(row?.invoiceTypeId)}>
            <button
              className="btn p-0"
              title="Mail Invoice"
              onClick={() => {
                setPreviewType('mail');
                setInvoiceTypeId(row?.invoiceTypeId);
                setInvoiceId(row?.id);
              }}>
              <AiFillMail className="cusotom-icon" />
            </button>
          </PermissionWrapper>

          {actionEnabled && (
            <PermissionWrapper
              componentCode={FlightComponentCode.DeleteInvoice}>
              <button
                className="btn p-0"
                title="Delete Invoice"
                disabled={
                  row?.paymentStatus === 'Paid' || row?.invoiceTypeId === 1
                }
                onClick={() => {
                  handleDelete(row?.id);
                }}>
                <BiSolidTrashAlt className="cusotom-icon" />
              </button>
            </PermissionWrapper>
          )}

          {actionEnabledForPaymentStatus && (
            <PermissionWrapper
              componentCode={
                FlightComponentCode?.RevalidateInvoicePaymentStatus
              }>
              <button
                className="btn p-0"
                title="Revalidate Payment Status"
                disabled={
                  row?.paymentStatus === 'Paid' &&
                  (row?.invoiceTypeId === 1 || row?.invoiceTypeId === 2)
                }
                onClick={() => handleRevalidateInvoicePaymentStatus(row?.id)}>
                <FaMoneyBillAlt className="cusotom-icon" />
              </button>
            </PermissionWrapper>
          )}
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

      <AttachmentModal
        modalShow={attcahmentModalShow}
        onHide={onHide}
        fileUrl={attachmentUrl}
      />

      {/* Preview Invoice  Modal */}
      {!!invoiceForPreviewId && (
        <InvoicePreview
          open={!!invoiceForPreviewId}
          handleClose={() => {
            setInvoiceForPreviewId(null);
            setInvoiceId(null);
            setInvoiceTypeId(null);
            setInvoiceBookingId(null);
          }}
          bookingInvoiceId={invoiceForPreviewId}
          invoiceTypeId={invoiceTypeId}
        />
      )}

      {/* invoice Edit */}
      {/* re-issued invoice */}
      {!!invoiceId && invoiceTypeId === InvoiceType.Reissue && !previewType && (
        <EditReIssuedInvoice
          open={!!invoiceId}
          modalClose={() => {
            setInvoiceId(null);
            setInvoiceTypeId(null);
            setInvoiceBookingId(null);
          }}
          bookingInvoiceId={invoiceId}
          setInvoiceId={setInvoiceId}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}
      {/* re-fund invoice */}
      {!!invoiceId && invoiceTypeId === InvoiceType.Refund && !previewType && (
        <EditRefundedInvoice
          open={!!invoiceId}
          modalClose={() => {
            setInvoiceId(null);
            setInvoiceTypeId(null);
            setInvoiceBookingId(null);
          }}
          bookingInvoiceId={invoiceId}
          setInvoiceId={setInvoiceId}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}

      {!!previewType && (
        <BookingIssueETicketReport
          open={!!previewType}
          handleClose={() => {
            setPreviewType('');
            setInvoiceId(null);
            setInvoiceTypeId(null);
            setInvoiceBookingId(null);
          }}
          bookingId={invoiceBookingId || bookingId}
          previewType={previewType}
          invoiceId={invoiceId}
          invoiceTypeId={invoiceTypeId}
        />
      )}

      {/* custom invoice */}
      {!!invoiceId && invoiceTypeId === InvoiceType.Custom && (
        <EditCustomInvoice
          open={!!invoiceId}
          modalClose={() => {
            setInvoiceId(null);
            setInvoiceTypeId(null);
            setInvoiceBookingId(null);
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
