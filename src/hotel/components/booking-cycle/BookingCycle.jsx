import { useState } from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import { HotelBookingCycleModal } from './BookingCycleModal';

export function HotelBookingCycle({ bookingId }) {
  if (!bookingId) return null;

  const [showBookingCycleModal, setShowBookingCycleModal] = useState(false);

  const { data: bookingCycleData, isFetching: isBookingCycleDataFetching } =
    useGetQuery(
      ['bookingCycleData', bookingId],
      `/refund/booking-cycle/${bookingId}`,
      {
        enabled: showBookingCycleModal
      }
    );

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
          bookingCycleData={bookingCycleData}
          isLoading={isBookingCycleDataFetching}
        />
      )}
    </>
  );
}

