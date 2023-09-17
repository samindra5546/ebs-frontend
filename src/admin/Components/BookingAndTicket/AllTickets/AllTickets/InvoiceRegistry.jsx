import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from "react-router-dom";
import { convertHyphenatedToTitleCase } from "../../../../../utilities/helperUtils";
import PageTitle from "../../../SharedLayouts/PageTitle";
import InvoiceRegistryActions from "./InvoiceRegistryActions";
import InvoiceRegistryGenerateAction from "./InvoiceRegistryGenerateAction";
import InvoiceRegistryTable from "./InvoiceRegistryTable";
import InvoiceTicketHistory from "./InvoiceTicketHistory";

const InvoiceRegistry = () => {
  const { bookingId } = useParams();
  const [searchParams] = useSearchParams();
  const listReference = searchParams.get("ref") || "";

  const dynamicActiveMenu = convertHyphenatedToTitleCase(listReference);

  const {
    data: { data: allInvoices = [] } = {},
    refetch: refetchAllInvoices,
    isLoading: allInvoicesLoading,
  } = useQuery([`/api/AllTicket/GetInvoiceRegistry/${bookingId}`]);

  return (
    <>
      <PageTitle
        activeMenu={dynamicActiveMenu || "All Tickets"}
        motherMenu="Bookings And Tickets"
        subMenus={["Invoice Registry"]}
        isBack={true}
      />
      <div className="col-lg-12">
        <InvoiceRegistryActions bookingId={bookingId} />

        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Invoice Registry</h4>
            <InvoiceRegistryGenerateAction
              listReference={listReference}
              refetchAllInvoices={refetchAllInvoices}
            />
          </div>
          <div className="card-body">
            <div className="mb-4">
              <InvoiceRegistryTable
                bookingId={bookingId}
                allInvoices={allInvoices}
                allInvoicesLoading={allInvoicesLoading}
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
