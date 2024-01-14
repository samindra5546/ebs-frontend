import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import GenerateInvoice from './Popups/GenerateInvoice';

const TicketCanceledStatus = 7;
const TicketVoidStatus = 8;
const TicketRefundedStatus = 10;

const NotEditableStatuses = [
  TicketCanceledStatus,
  TicketVoidStatus,
  TicketRefundedStatus
];

const InvoiceRegistryGenerateAction = ({
  ticketData = {},
  refetchAllInvoices = console.log
}) => {
  const [modalShow, setModalShow] = useState(false);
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

  return (
    <div className="custom-button">
      {!!actionEnabled && (
        <button className="btn" onClick={() => setModalShow(true)}>
          Generate New Invoice
        </button>
      )}

      {!!actionEnabled && !!modalShow && (
        <GenerateInvoice
          modalShow={modalShow}
          setModalShow={setModalShow}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}
    </div>
  );
};

export default InvoiceRegistryGenerateAction;
