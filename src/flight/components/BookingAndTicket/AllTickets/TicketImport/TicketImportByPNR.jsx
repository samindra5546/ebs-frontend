import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { useParams } from "react-router-dom";
import flightAPI from "../../../../helpers/flightAPI";
import { handleOnErrorValidationMessage } from "../../../../helpers/validationMessageHandler";
import PageTitle from "../../../SharedLayouts/PageTitle";
import BookingTicketForm from "./BookingTicketForm";
import TicketPNRSearchForm from "./TicketPNRSearchForm";

const TicketImportByPNR = () => {
  const [searchBody, setSearchBody] = useState({});
  const { bookingId = "" } = useParams();

  const {
    data: { data: { data: ticketInfo = {} } = {} } = {},
    // data: ticketInfo = {},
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
        subMenus={["Invoice Registry", "Mark as issued"]}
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
