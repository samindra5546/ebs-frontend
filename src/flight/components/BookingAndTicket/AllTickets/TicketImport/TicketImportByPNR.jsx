import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { convertHyphenatedToTitleCase } from "../../../../../utilities/helperUtils";
import flightAPI from "../../../../helpers/flightAPI";
import { handleOnErrorValidationMessage } from "../../../../helpers/validationMessageHandler";
import useFlightCreate from "../../../../hooks/useFlightCreate";
import CustomLoading from "../../../SharedLayouts/CustomLoading";
import PageTitle from "../../../SharedLayouts/PageTitle";
import BookingTicketForm from "./BookingTicketForm";
import TicketPNRSearchForm from "./TicketPNRSearchForm";

const validActionPaths = ["mark-as-issued", "mark-as-reissued"];

const TicketImportByPNR = () => {
  const [searchBody, setSearchBody] = useState({});
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { bookingId = "", parentMenu = "" } = useParams();

  const pathSegments = pathname.split("/");
  const lastPath = pathSegments[pathSegments.length - 1];
  const isValidPath = validActionPaths.some((e) => e === lastPath);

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

  const { mutate: ticketIssueMutation, isLoading: ticketIssueMutationLoading } =
    useFlightCreate({
      endpoint: `/api/AllTicket/TicketStatusUpdateForReIssue`,
      onSuccess: () => {
        navigate(`/${parentMenu}`);
      },
    });

  const handleMarkReissued = async (data) => {
    console.log(data);
    return;
    // const { isConfirmed } = await Swal.fire({
    //   title: "Are you sure?",
    //   text: "Current booking details will be replaced permanently!",
    //   showCancelButton: true,
    //   confirmButtonColor: "#9568FF",
    //   cancelButtonColor: "#d33",
    //   confirmButtonText: "Confirm",
    // });

    // if (isConfirmed) {
    //   ticketIssueMutation({ ...searchBody, bookingId });
    // }
  };

  const onSearchSubmit = (data) => {
    setSearchBody(data);
    ticketInfoMutation(data);
  };

  console.log(ticketInfo);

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

      {isValidPath ? (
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

              {ticketInfoLoading ? (
                <CustomLoading fullscreen={false} />
              ) : (
                !!ticketInfo?.bookingId && (
                  <BookingTicketForm
                    onFormSubmit={handleMarkReissued}
                    formSubmissionLoading={ticketIssueMutationLoading}
                    ticketInfo={ticketInfo}
                  />
                )
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="alert alert-warning text-center fs-5" role="alert">
          This action is not supported!
        </div>
      )}
    </div>
  );
};

export default TicketImportByPNR;
