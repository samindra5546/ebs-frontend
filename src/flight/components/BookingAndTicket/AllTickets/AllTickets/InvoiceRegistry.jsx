import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { convertHyphenatedToTitleCase } from '../../../../../utilities/helperUtils';
import PageTitle from '../../../SharedLayouts/PageTitle';
import InvoiceRegistryActions from './InvoiceRegistryActions';
import InvoiceRegistryGenerateAction from './InvoiceRegistryGenerateAction';
import InvoiceRegistryTable from './InvoiceRegistryTable';
import InvoiceTicketHistory from './InvoiceTicketHistory';

const InvoiceRegistry = () => {
  const { bookingId = '', parentMenu = '' } = useParams();
  const navigate = useNavigate();

  const dynamicActiveMenu = convertHyphenatedToTitleCase(parentMenu);

  const {
    data: { data: allInvoices = [] } = {},
    refetch: refetchAllInvoices,
    isLoading: allInvoicesLoading
  } = useQuery([`/api/AllTicket/GetInvoiceRegistry/${bookingId}`]);

  return (
    <>
      <PageTitle
        activeMenu={dynamicActiveMenu || 'All Tickets'}
        motherMenu="Action Center"
        subMenus={['Invoice Registry']}
        isBack={true}
        onBackCallback={() => navigate(`/${parentMenu}`)}
      />
      <div className="col-lg-12">
        <InvoiceRegistryActions />

        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Invoice Registry</h4>
            <InvoiceRegistryGenerateAction
              refetchAllInvoices={refetchAllInvoices}
            />
          </div>
          <div className="card-body">
            <div className="mb-4">
              <InvoiceRegistryTable
                bookingId={bookingId}
                allInvoices={allInvoices}
                allInvoicesLoading={allInvoicesLoading}
                refetchAllInvoices={refetchAllInvoices}
              />
            </div>

            <InvoiceTicketHistory bookingId={bookingId} />
          </div>
        </div>
      </div>
    </>
  );
};

export default InvoiceRegistry;
