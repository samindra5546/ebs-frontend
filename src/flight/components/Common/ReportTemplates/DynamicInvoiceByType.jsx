import { lazy } from '@loadable/component';
import { useQuery } from '@tanstack/react-query';
import { Suspense, forwardRef } from 'react';
import CustomLoading from '../../SharedLayouts/CustomLoading';

const CustomInvoice = lazy(() => import('./Invoices/CustomInvoice'));
const TicketRefundInvoiceTemplate = lazy(
  () =>
    import(
      '../../BookingAndTicket/Shared/InvoiceTemplates/TicketRefundInvoiceTemplate'
    )
);
const TicketReIssueInvoiceTemplate = lazy(
  () =>
    import(
      '../../BookingAndTicket/Shared/InvoiceTemplates/TicketReIssueInvoiceTemplate'
    )
);
const TicketIssueInvoiceTemplate = lazy(
  () =>
    import(
      '../../BookingAndTicket/Shared/InvoiceTemplates/TicketIssueInvoiceTemplate'
    )
);

// Id	Name
// 1	TicketIssue
// 2	Reissue
// 3	CreditNote
// 4	Custom

const getApiEndpointByType = (type) => {
  switch (type) {
    case 1:
      return '/api/CustomerReport/GetBookingIssueInfo';

    case 2:
      return '/api/CustomerReport/GetBookingReIssueInfo';

    case 3:
      return '/api/CustomerReport/GetBookingRefundInfo';

    case 4:
      return '/api/AllTicket/GetCustomInvoiceInfoForReport';

    default:
      return '';
  }
};

const getInvoiceByType = (type) => {
  switch (type) {
    case 1:
      return TicketIssueInvoiceTemplate;

    case 2:
      return TicketReIssueInvoiceTemplate;

    case 3:
      return TicketRefundInvoiceTemplate;

    case 4:
      return CustomInvoice;

    default:
      return <div>No Invoice</div>;
  }
};

const DynamicInvoiceByType = (
  { bookingInvoiceId = null, invoiceTypeId = null },
  ref
) => {
  const {
    data: { data: invoiceData = {} } = {},
    isLoading: invoiceDataLoading
  } = useQuery(
    [`${getApiEndpointByType(invoiceTypeId)}?InvoiceId=${bookingInvoiceId}`],
    {
      enabled: !!bookingInvoiceId && !!getApiEndpointByType(invoiceTypeId)
    }
  );

  const InvoiceComponent = getInvoiceByType(invoiceTypeId);

  return (
    <Suspense fallback={<CustomLoading />}>
      {invoiceDataLoading ? (
        <CustomLoading />
      ) : (
        <div ref={ref}>{<InvoiceComponent ticketData={invoiceData} />}</div>
      )}
    </Suspense>
  );
};

export default forwardRef(DynamicInvoiceByType);
