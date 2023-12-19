import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { convertHyphenatedToTitleCase } from '../../../../../utilities/helperUtils';
import flightAPI from '../../../../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../../../../helpers/validationMessageHandler';
import useFlightCreate from '../../../../hooks/useFlightCreate';
import CustomLoading from '../../../SharedLayouts/CustomLoading';
import PageTitle from '../../../SharedLayouts/PageTitle';
import BookingTicketForm from './BookingTicketForm';
import TicketPNRSearchForm from './TicketPNRSearchForm';

const TicketImportByPNR = () => {
  const [searchBody, setSearchBody] = useState({});
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { bookingId = '' } = useParams();

  const pathSegments = pathname.split('/');
  const lastPath = pathSegments[pathSegments?.length - 1];
  const isReissue = lastPath === 'mark-as-reissued';

  const {
    data: { data: { data: ticketInfo = {}, message: supplierError } = {} } = {},
    mutate: ticketInfoMutation,
    isLoading: ticketInfoLoading,
    isError
  } = useMutation(
    (payload) => {
      const searchQuery = Object.entries(payload)
        .filter((query = []) => Boolean(query[1]))
        .map(([key, value]) => `${key}=${value}`)
        .join('&');
      return flightAPI(
        `/api/AllTicket/GetTicketInfoFromSupplierGateway?BookingId=${bookingId}&${searchQuery}`
      );
    },
    {
      onError: handleOnErrorValidationMessage
    }
  );

  const { mutate: ticketIssueMutation, isLoading: ticketIssueMutationLoading } =
    useFlightCreate({
      endpoint: `/api/AllTicket/${
        isReissue
          ? 'TicketStatusUpdateForReIssue'
          : 'TicketStatusUpdateForIssue'
      }`,
      onSuccess: () => {
        navigate(-1);
      }
    });

  const handleMarkReissued = async (data) => {
    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'Current booking details will be replaced permanently!',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Confirm'
    });

    if (isConfirmed) {
      ticketIssueMutation(data);
    }
  };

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
          'Invoice Registry',
          `${convertHyphenatedToTitleCase(lastPath)}`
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
                Failed to import ticket with provided PNR
              </div>
            )}

            {!!supplierError && !isError && (
              <div className="alert alert-warning" role="alert">
                {supplierError}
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
                  isReissue={isReissue}
                />
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketImportByPNR;
