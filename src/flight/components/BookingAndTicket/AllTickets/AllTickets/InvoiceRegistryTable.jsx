import { useMutation } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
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
import TableEmptyMessage from '../../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../SharedLayouts/TableLoaderSkeleton';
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
  const [attachmentModalShow, setAttachmentModalShow] = useState(false);
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [previewType, setPreviewType] = useState('');
  const onHide = () => setAttachmentModalShow(false);
  const navigate = useNavigate();
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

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

  const handleTableRowClick = (index) => {
    setClickedRowIndex(index);
  };

  const paymentDetailsHistoryLength =
    allInvoices?.map(
      (invoiceData) => invoiceData?.paymentDetailsHistory?.length
    ) || 0;

  return (
    <>
      {allInvoicesLoading ? (
        <Table responsive primary-table-bordered table-bordered>
          <TableLoaderSkeleton rowCount={5} />
        </Table>
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary text-center">
            <tr className="text-white bg-primary">
              <th>
                Generated <br /> On
              </th>
              <th>
                Generated <br /> by
              </th>
              <th>
                Invoice <br /> Number
              </th>
              <th>
                Cost <br /> Component
              </th>
              <th>Remarks</th>
              <th>
                Invoice <br /> Amount
              </th>
              <th>
                Payment <br /> Status
              </th>
              {/* list of data */}
              <th>
                Paid <br /> on
              </th>
              <th>Trx ID</th>
              <th>
                Payment <br /> Method
              </th>
              <th>
                Payment <br /> Amount
              </th>
              <th>
                Gateway <br /> Channel
              </th>
              <th>
                Issuing <br /> Bank
              </th>
              <th>
                BIN <br /> Number
              </th>
              <th>
                CARD /<br /> MFS Number
              </th>
              <th>Attachment</th>
              <th>Actions</th>
            </tr>
          </thead>

          {allInvoices?.length > 0 ? (
            <tbody>
              {allInvoices?.map((invoiceData, index) => (
                <Fragment key={index + 1}>
                  <tr
                    onClick={() => handleTableRowClick(index)}
                    className={`${clickedRowIndex === index ? 'selected-row' : ''} `}>
                    <td rowSpan={paymentDetailsHistoryLength[index] + 1}>
                      {invoiceData?.generatedOn &&
                        `${dateFormatter(invoiceData?.generatedOn)} - 
                  ${timeFormatter(invoiceData?.generatedOn)}`}
                    </td>
                    <td rowSpan={paymentDetailsHistoryLength[index] + 1}>
                      {invoiceData?.generatedBy || ''}
                    </td>
                    <td rowSpan={paymentDetailsHistoryLength[index] + 1}>
                      {invoiceData?.invoiceNumber || ''}
                    </td>
                    <td rowSpan={paymentDetailsHistoryLength[index] + 1}>
                      {invoiceData?.costComponent || ''}
                    </td>
                    <td rowSpan={paymentDetailsHistoryLength[index] + 1}>
                      {invoiceData?.remarks || ''}
                    </td>
                    <td rowSpan={paymentDetailsHistoryLength[index] + 1}>
                      {invoiceData?.amount?.toLocaleString('en-IN') || 0}
                    </td>
                    <td rowSpan={paymentDetailsHistoryLength[index] + 1}>
                      {invoiceData?.paymentStatus || ''}
                    </td>

                    {invoiceData?.paymentDetailsHistory?.length === 0 && (
                      <>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                      </>
                    )}
                  </tr>

                  {/* nested list */}
                  {invoiceData?.paymentDetailsHistory?.length > 0 && invoiceData?.paymentDetailsHistory?.map(
                    (paymentDetails, paymentDetailsHistoryIndex) => (
                      <tr
                        key={paymentDetailsHistoryIndex + 1}
                        onClick={() => handleTableRowClick(index)}
                        className={`${clickedRowIndex === index ? 'selected-row' : ''} `}>
                        <td>
                          {paymentDetails?.paidOn &&
                            `${dateFormatter(paymentDetails?.paidOn || '')} - ${timeFormatter(paymentDetails?.paidOn || '')}`}
                        </td>
                        <td>{paymentDetails?.trxId || ''}</td>
                        <td>{paymentDetails?.paymentMethod || ''}</td>
                        <td>
                          {paymentDetails?.paymentAmount?.toLocaleString(
                            'en-IN'
                          ) || 0}
                        </td>
                        <td>{paymentDetails?.paymentGatewayName || ''}</td>
                        <td>{paymentDetails?.issuingBankName || ''}</td>
                        <td>{paymentDetails?.bankBinNumber || ''}</td>
                        <td>{paymentDetails?.cardNumber || ''}</td>
                        <td>
                          {paymentDetails?.attachmentPath ? (
                            <button
                              title="Click to see Attachment"
                              className="d-flex gap-2 align-items-center bg-transparent"
                              onClick={() => {
                                setAttachmentModalShow(true);
                                setAttachmentUrl(
                                  paymentDetails?.attachmentPath
                                );
                              }}>
                              <u>Click to Show</u>
                            </button>
                          ) : (
                            <span>N/A</span>
                          )}
                        </td>

                        {paymentDetailsHistoryIndex === 0 && (
                          <td rowSpan={paymentDetailsHistoryLength[index]}>
                            <div className="d-flex gap-1 justify-content-center">
                              <PermissionWrapper
                                componentCode={FlightComponentCode.ViewInvoice}>
                                <button
                                  className="btn p-0"
                                  title="View Invoice"
                                  disabled={
                                    !(
                                      invoiceData?.invoiceTypeId === 2 ||
                                      invoiceData?.invoiceTypeId === 3 ||
                                      invoiceData?.invoiceTypeId === 5
                                    )
                                  }
                                  onClick={() => {
                                    setInvoiceForPreviewId(invoiceData?.id);
                                    setInvoiceTypeId(
                                      invoiceData?.invoiceTypeId
                                    );
                                  }}>
                                  <AiFillEye className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>
                              {!!actionEnabled && (
                                <PermissionWrapper
                                  componentCode={getInvoiceEditComponentCode(
                                    invoiceData?.invoiceTypeId
                                  )}>
                                  {invoiceData?.hasInvoiceEditable ? (
                                    <Link
                                      to={`/${pathname?.substring(1)}/update-invoice/${invoiceData?.id}?type=${invoiceData?.invoiceTypeId}`}>
                                      <button
                                        className="btn p-0"
                                        title="Edit Invoice"
                                        disabled={
                                          !invoiceData?.hasInvoiceEditable
                                        }>
                                        <AiFillEdit className="cusotom-icon" />
                                      </button>
                                    </Link>
                                  ) : (
                                    <button
                                      className="btn p-0"
                                      title="Edit Invoice"
                                      disabled>
                                      <AiFillEdit className="cusotom-icon" />
                                    </button>
                                  )}
                                </PermissionWrapper>
                              )}

                              <PermissionWrapper
                                componentCode={getInvoicePrintComponentCode(
                                  invoiceData?.invoiceTypeId
                                )}>
                                <button
                                  className="btn p-0"
                                  title="Print Invoice"
                                  onClick={() => {
                                    setPreviewType('invoice');
                                    setInvoiceId(invoiceData?.id);
                                    setInvoiceTypeId(
                                      invoiceData?.invoiceTypeId
                                    );
                                    setInvoiceBookingId(invoiceData?.bookingId);
                                  }}>
                                  <AiFillPrinter className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>

                              <PermissionWrapper
                                componentCode={getInvoiceMailComponentCode(
                                  invoiceData?.invoiceTypeId
                                )}>
                                <button
                                  className="btn p-0"
                                  title="Mail Invoice"
                                  onClick={() => {
                                    setPreviewType('mail');
                                    setInvoiceTypeId(
                                      invoiceData?.invoiceTypeId
                                    );
                                    setInvoiceId(invoiceData?.id);
                                  }}>
                                  <AiFillMail className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>

                              {actionEnabled && (
                                <PermissionWrapper
                                  componentCode={
                                    FlightComponentCode.DeleteInvoice
                                  }>
                                  <button
                                    className="btn p-0"
                                    title="Delete Invoice"
                                    disabled={
                                      invoiceData?.paymentStatus === 'Paid' ||
                                      invoiceData?.invoiceTypeId === 1
                                    }
                                    onClick={() => {
                                      handleDelete(invoiceData?.id);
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
                                      invoiceData?.paymentStatus === 'Paid' &&
                                      (invoiceData?.invoiceTypeId === 1 ||
                                        invoiceData?.invoiceTypeId === 2)
                                    }
                                    onClick={() =>
                                      handleRevalidateInvoicePaymentStatus(
                                        invoiceData?.id
                                      )
                                    }>
                                    <FaMoneyBillAlt className="cusotom-icon" />
                                  </button>
                                </PermissionWrapper>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    )
                  )}
                </Fragment>
              ))}
            </tbody>
          ) : (
            <TableEmptyMessage />
          )}
        </Table>
      )}

      <AttachmentModal
        modalShow={attachmentModalShow}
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
