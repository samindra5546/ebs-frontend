import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { prettyDateTime } from "../../../../../utilities/dateFormatter";
import { handleOnErrorValidationMessage } from "../../../../helpers/validationMessageHandler";
import useFlightCreate from "../../../../hooks/useFlightCreate";
import PageTitle from "../../../SharedLayouts/PageTitle";
import TicketPNRSearchForm from "./TicketPNRSearchForm";

const TicketImportByPNR = ({ actionType = "", handleClose = console.log }) => {
  const [searchBody, setSearchBody] = useState({});
  const navigate = useNavigate();
  const { bookingId = "", parentMenu = "" } = useParams();

  const searchQuery = Object.entries(searchBody)
    .map(([key, value]) => `${key}=${value}`)
    .join("&");

  const { data: { data: ticketInfo = {} } = {}, isLoading: ticketInfoLoading } =
    useQuery(
      [
        `/api/AllTicket/GetTicketInfoFromSupplierGateway?BookingId=${bookingId}&${searchQuery}`,
      ],
      {
        enabled: !!searchQuery,
        onError: handleOnErrorValidationMessage,
      },
    );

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
            setSearchBody={setSearchBody}
            isDisabled={!!searchQuery && ticketInfoLoading}
          />

          <div
            className={`ticket-details-container ${
              !!ticketInfo?.bookingId && "visible"
            }`}
          >
            <hr />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketImportByPNR;
