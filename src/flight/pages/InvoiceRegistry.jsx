import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useParams } from 'react-router-dom';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { convertHyphenatedToTitleCase } from '../../utilities/helperUtils';
import InvoiceRegistryActions from '../components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistryActions';
import InvoiceRegistryGenerateAction from '../components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistryGenerateAction';
import InvoiceRegistryTable from '../components/BookingAndTicket/AllTickets/AllTickets/InvoiceRegistryTable';
import InvoiceTicketHistory from '../components/BookingAndTicket/AllTickets/AllTickets/InvoiceTicketHistory';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';

const InvoiceRegistry = () => {
  const { bookingId = '', parentMenu = '' } = useParams();
  const dynamicActiveMenu = convertHyphenatedToTitleCase(parentMenu);
  const { pathname } = useLocation();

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

  return (
    <>
      <PageTitle
        activeMenu={dynamicActiveMenu || 'All Tickets'}
        motherMenu="Action Center"
        subMenus={['Invoice Registry']}
        isBack={true}
      />
      <InvoiceRegistryActions
        ticketData={ticketData}
        ticketDataLoading={ticketDataLoading}
        refetchTicketReportInfo={refetchTicketReportInfo}
      />

      <PermissionWrapper
        componentCode={FlightComponentCode.ViewInvoiceRegistry}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Invoice Registry</h4>
            {/* Previous Invoice  */}
            <InvoiceRegistryGenerateAction
              ticketData={ticketData}
              refetchAllInvoices={refetchAllInvoices}
            />

            {/* New Invoice  */}
            {console.log(pathname.substring(1))}
            <div className="custom-button">
              <Link to={`/${pathname?.substring(1)}/generate-new-invoice`}>
                <button className="btn">Generate New Invoice</button>
              </Link>
            </div>
          </div>
          <div className="card-body">
            <div className="mb-4">
              <InvoiceRegistryTable
                ticketData={ticketData}
                bookingId={bookingId}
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
      </PermissionWrapper>
    </>
  );
};

export default InvoiceRegistry;
