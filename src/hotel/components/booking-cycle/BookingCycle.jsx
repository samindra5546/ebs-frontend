import { useState } from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import { HotelBookingCycleModal } from './BookingCycleModal';

export function HotelBookingCycle({ bookingId }) {
  if (!bookingId) return null;

  const [showBookingCycleModal, setShowBookingCycleModal] = useState(false);

  //   const { data: bookingCycleData, isFetching: isBookingCycleDataFetching } =
  //     useGetQuery(
  //       ['bookingCycleData', bookingId],
  //       `/refund/booking-cycle/${bookingId}`,
  //       {
  //         enabled: showBookingCycleModal
  //       }
  //     );

  function handleOpenBookingCycleModal() {
    setShowBookingCycleModal(true);
  }

  function handleCloseBookingCycleModal() {
    setShowBookingCycleModal(false);
  }

  return (
    <>
      <div className="card py-3">
        <div className="d-flex justify-content-evenly gap-2 custom-button">
          <button className="btn" onClick={handleOpenBookingCycleModal}>
            LOGS OF BOOKING
          </button>
        </div>
      </div>

      {showBookingCycleModal && (
        <HotelBookingCycleModal
          showBookingCycleModal={showBookingCycleModal}
          onCloseBookingCycleModal={handleCloseBookingCycleModal}
          //   TODO: Need to update hardcode values
          bookingCycleData={bookingCycleDetails}
          isLoading={false}
        />
      )}
    </>
  );
}

const bookingCycleDetails = [
  {
    stageName: 'Booking',
    date: '2025-03-12T05:48:02.173684',
    description: "Ramada by Wyndham Cox's Bazar1 Booking Id:HB20250312YM53HX",
    attachment:
      'https://cdn.firsttrip.com/otaHotelUpload/refundAttachment/202503/1742187521865_1_aws_HB202502110OW6MG.pdf'
  },
  {
    stageName: 'Payment',
    date: '2025-03-12T05:49:13.155547',
    description: 'A Payment for Booking Id: HB20250312YM53HX has been Paid.'
  },
  {
    stageName: 'Booking Cancel',
    date: '2025-03-12T06:02:52.919191',
    description: 'Cancel Booking.'
  },
  {
    stageName: 'Refund Initiated',
    date: '2025-03-12T13:42:01.720862',
    description: ''
  },
  {
    stageName: 'Refund In Progress',
    date: '2025-03-12T13:42:18.798518',
    description: ''
  },
  {
    stageName: 'Refund Approved',
    date: '2025-03-12T13:42:32.187589',
    description: ''
  },
  {
    stageName: 'Refunded',
    date: '2025-03-12T13:42:51.604765',
    description: ''
  }
];

