import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Button, Modal } from 'react-bootstrap';
import { handleOnErrorValidationMessage } from '../../../../../helpers/validationMessageHandler';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';
import AddonDetails from '../../../Shared/AddonDetails';
import FareDetails from '../../../Shared/FareDetails';
import FlightSegmentDetails from '../../../Shared/FlightSegmentDetails';
import PassengerDetails from '../../../Shared/PassengerDetails';
import TicketDetailsHeader from '../../../Shared/TicketDetailsHeader';
import InvoiceRegistryTable from '../InvoiceRegistryTable';
import TicketBookingInfo from '../TicketBookingInfo';

const TicketHistoryDetailsPopup = ({ show, handleClose, ticketBookingId }) => {
  // getting Ticket histoy details data
  const {
    data: { data: ticketHistoryDetailsData = {} } = {},
    error,
    isLoading
  } = useQuery([`/api/Booking/BookingTreeHistoryDetail/${ticketBookingId}`], {
    enabled: !!ticketBookingId,
    cacheTime: 0,
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered={'center'}
      size="xl">
      <Modal.Header closeButton className=" px-4">
        <Modal.Title>Ticket History</Modal.Title>
      </Modal.Header>
      {isLoading ? (
        <CustomLoading fullscreen={true} />
      ) : (
        <Modal.Body className="py-2 px-4">
          {ticketHistoryDetailsData?.bookingCode ? (
            <>
              <div className="mb-3 passenger-info-header">
                <p className="my-1 text-uppercase">Ticket Booking Info</p>
                <TicketBookingInfo bookingInfo={ticketHistoryDetailsData} />
              </div>
              <div className="mb-3 passenger-info-header">
                <p className="my-1 text-uppercase">Passengers Info</p>
                <PassengerDetails
                  passengers={
                    ticketHistoryDetailsData?.eTicketHistoryPassengerInfo
                  }
                />
              </div>
              <div className="mb-3 passenger-info-header">
                <p className="my-1 text-uppercase">Flight Details</p>
                <FlightSegmentDetails
                  flights={
                    ticketHistoryDetailsData?.eTicketHistoryFlightDetails
                  }
                />
              </div>

              {ticketHistoryDetailsData?.eTicketHistoryBookingAddons?.length >
                0 && (
                <>
                  <TicketDetailsHeader text="Addon Details" />
                  <AddonDetails
                    addonsData={
                      ticketHistoryDetailsData?.eTicketHistoryBookingAddons
                    }
                  />
                </>
              )}

              <div className=" passenger-info-header">
                <p className="my-1 text-uppercase">Fare Details</p>
                <FareDetails ticket={ticketHistoryDetailsData} />
              </div>
              <div className=" passenger-info-header">
                <p className="my-1 text-uppercase">Invoice List</p>
                <div className="previous-invoice-registry-table-container">
                  <InvoiceRegistryTable
                    allInvoices={
                      ticketHistoryDetailsData?.eTicketHistoryInvoiceRegistries
                    }
                    bookingId={ticketHistoryDetailsData?.bookingId}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="text-center my-2">
              <h4>
                <i className="fa fa-exclamation-triangle text-warning me-2 fs-3" />
                {error?.response?.data?.message ??
                  'Sorry! No data found at this moment. Please try again later.'}
              </h4>
            </div>
          )}
        </Modal.Body>
      )}
      <Modal.Footer className="py-2 px-3">
        <Button
          variant="danger"
          onClick={() => {
            handleClose();
          }}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default TicketHistoryDetailsPopup;
