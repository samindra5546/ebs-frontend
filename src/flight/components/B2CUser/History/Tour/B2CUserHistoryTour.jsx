import { Modal } from 'react-bootstrap';
import { FadeLoader } from 'react-spinners';
import InvoiceTicketHistory from '../Flight/InvoiceTicketHistory';
import { useGetQuery } from '../../../../../shared/api/Mutations';

export const B2CUserHistoryTour = ({ show, handleClose, bookingId }) => {
  // const {
  //   data: { data: ticketHistory = [] } = {},
  //   isLoading: ticketHistoryLoading
  // } = useQuery(
  //   [
  //     `/api/CustomerReport/GetETicketBookingById?BookingId=${bookingId}`,
  //     bookingId
  //   ],
  //   {
  //     enabled: !!bookingId
  //   }
  // );

  const { data: ticketHistory, isLoading: ticketHistoryLoading } = useGetQuery(
    ['userWiseBooking'],
    `/tourBookings/preview/${bookingId}`,
    {
      enabled: !!bookingId
    },
    {}
  );

  console.log('🚀 ~ B2CUserHistoryTour ~ ticketHistory:', ticketHistory);
  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Flight Info</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {ticketHistoryLoading ? (
          <div className="container-fluid py-5 d-flex justify-content-center align-items-center ">
            <FadeLoader color="#9568ff" size={30} loading={true} />
          </div>
        ) : (
          <InvoiceTicketHistory
            bookingId={bookingId}
            ticketHistory={ticketHistory}
            ticketHistoryLoading={ticketHistoryLoading}
          />
        )}
      </Modal.Body>
    </Modal>
  );
};
