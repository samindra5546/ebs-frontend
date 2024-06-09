import { Modal } from 'react-bootstrap';
import { FadeLoader } from 'react-spinners';
import { useGetQuery } from '../../../../../shared/api/Mutations';
import InvoiceTicketHistory from './InvoiceTourHistory';

export const B2CUserHistoryTour = ({
  show,
  handleClose,
  bookingId,
  ServiceID
}) => {
  console.log('🚀 ~ B2CUserHistoryTour ~ bookingId:', bookingId);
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

  // const { data: ticketHistory, isLoading: ticketHistoryLoading } = useGetQuery(
  //   ['userWiseBooking'],
  //   `/tourBookings/preview/${bookingId}`,
  //   {
  //     enabled: !!bookingId
  //   },
  //   {}
  // );

  const { data: previewData, isLoading: previewLoading } = useGetQuery(
    ['previewData'],
    `/tourBookings/preview/${bookingId}`,
    {
      enabled: !!bookingId
    },
    {}
  );

  // console.log('🚀 ~ B2CUserHistoryTour ~ previewData:', previewData);

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Tour Info</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {previewLoading ? (
          <div className="container-fluid py-5 d-flex justify-content-center align-items-center ">
            <FadeLoader color="#9568ff" size={30} loading={true} />
          </div>
        ) : (
          <InvoiceTicketHistory
            bookingId={bookingId}
            previewData={previewData}
            ticketHistoryLoading={previewLoading}
          />
        )}
      </Modal.Body>
    </Modal>
  );
};
