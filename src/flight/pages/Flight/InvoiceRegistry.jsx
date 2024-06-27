import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { convertHyphenatedToTitleCase } from '../../../utilities/helperUtils';
import InvoiceRegistryActions from '../../components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistryActions';
import InvoiceRegistryGenerateAction from '../../components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistryGenerateAction';
import InvoiceRegistryTable from '../../components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistryTable';
import InvoiceTicketHistory from '../../components/BookingAndTicket/AllTickets/AllTickets/InvoiceTicketHistory';
import CustomLoading from '../../components/SharedLayouts/CustomLoading';
import PageTitle from '../../components/SharedLayouts/PageTitle';

const TicketVoidStatus = 8;
const TicketRefundedStatus = 10;

const NotEditableStatuses = [TicketVoidStatus, TicketRefundedStatus];

const InvoiceRegistry = () => {
  const { bookingId = '', parentMenu = '' } = useParams();
  const dynamicActiveMenu = convertHyphenatedToTitleCase(parentMenu);

  const {
    data: { data: allInvoices = [] } = {},
    refetch: refetchAllInvoices,
    isLoading: allInvoicesLoading
  } = useQuery([`/api/AllTicket/GetInvoiceRegistry/${bookingId}`]);

  const {
    data: { data: ticketData = {} } = {},
    isLoading: ticketDataLoading,
    refetch: refetchTicketReportInfo
  } = useQuery([
    `/api/CustomerReport/GetBookingIssueInfo?BookingId=${bookingId}`
  ]);

  const {
    data: { data: ticketHistory = [] } = {},
    isLoading: ticketHistoryLoading
  } = useQuery([`/api/AllTicket/GetETicketHistory/${bookingId}`]);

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
    <>
      <PageTitle
        activeMenu={dynamicActiveMenu || 'All Tickets'}
        motherMenu="Action Center"
        subMenus={['Invoice Registry']}
        isBack={true}
      />
      <div className="col-lg-12">
        <InvoiceRegistryActions
          ticketData={ticketData}
          ticketDataLoading={ticketDataLoading}
          refetchTicketReportInfo={refetchTicketReportInfo}
        />

        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Invoice Registry</h4>
            <InvoiceRegistryGenerateAction
              actionEnabled={actionEnabled}
              refetchAllInvoices={refetchAllInvoices}
            />
          </div>
          <div className="card-body">
            <div className="mb-4">
              <InvoiceRegistryTable
                actionEnabled={actionEnabled}
                bookingId={bookingId}
                ticketData={ticketData}
                allInvoices={allInvoices}
                allInvoicesLoading={allInvoicesLoading}
                refetchAllInvoices={refetchAllInvoices}
              />
            </div>

            {ticketHistoryLoading ? (
              <CustomLoading fullscreen={false} />
            ) : (
              <InvoiceTicketHistory
                bookingId={bookingId}
                ticketHistory={ticketHistory}
                ticketHistoryLoading={ticketHistoryLoading}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default InvoiceRegistry;
