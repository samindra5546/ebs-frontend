import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { convertHyphenatedToTitleCase } from "../../../../../utilities/helperUtils";
import flightAPI from "../../../../helpers/flightAPI";
import { handleOnErrorValidationMessage } from "../../../../helpers/validationMessageHandler";
import PageTitle from "../../../SharedLayouts/PageTitle";
import BookingTicketForm from "./BookingTicketForm";
import TicketPNRSearchForm from "./TicketPNRSearchForm";

const validActionPaths = ["mark-as-issued", "mark-as-reissued"];

const TicketImportByPNR = () => {
  const [searchBody, setSearchBody] = useState({});
  const { bookingId = "" } = useParams();
  const { pathname } = useLocation();

  const pathSegments = pathname.split("/");
  const lastPath = pathSegments[pathSegments.length - 1];
  const isValidPath = validActionPaths.some((e) => e === lastPath);
  console.log(isValidPath); // "mark-as-reissued"

  const {
    data: { data: { data: ticketInfo = {} } = {} } = {},
    mutate: ticketInfoMutation,
    isLoading: ticketInfoLoading,
    isError,
  } = useMutation(
    (payload) => {
      const searchQuery = Object.entries(payload)
        .map(([key, value]) => `${key}=${value}`)
        .join("&");
      return flightAPI(
        `/api/AllTicket/GetTicketInfoFromSupplierGateway?BookingId=${bookingId}&${searchQuery}`,
      );
    },
    {
      onError: handleOnErrorValidationMessage,
    },
  );

  const onSearchSubmit = (data) => {
    setSearchBody(data);
    ticketInfoMutation(data);
  };

  return (
    <div>
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Action Center"
        subMenus={[
          "Invoice Registry",
          `${convertHyphenatedToTitleCase(lastPath)}`,
        ]}
        isBack={true}
      />

      <div className="card ticket-action-container">
        <div className="card-header gap-3">
          <h5 className="m-0">Ticket Import by PNR</h5>
        </div>
        <div className="card-body">
          <TicketPNRSearchForm
            onSearch={onSearchSubmit}
            isDisabled={ticketInfoLoading}
          />

          <div className={`ticket-details-container visible`}>
            <hr />
            {!!searchBody?.SupplierPnr && isError && (
              <div className="alert alert-warning" role="alert">
                No ticket was found!
              </div>
            )}

            {!!ticketInfo?.bookingId && (
              <BookingTicketForm ticketInfo={ticketInfo} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketImportByPNR;
