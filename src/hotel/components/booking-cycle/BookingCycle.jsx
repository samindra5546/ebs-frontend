import { useState } from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import { HotelBookingCycleModal } from './BookingCycleModal';

/**
 * HotelBookingCycle Component
 *
 * This component renders a button to open a modal displaying the booking cycle logs
 * for a given `bookingId`. It fetches booking cycle data when the modal is opened.
 *
 * @component
 * @param {Object} props - Component props
 * @param {string} props.bookingId - The unique identifier for the booking
 * @returns {JSX.Element|null} Returns JSX for the component or null if `bookingId` is not provided
 */
export function HotelBookingCycle({ bookingId }) {
  // Do not render the component if `bookingId` is missing
  if (!bookingId) return null;

  // State to control the visibility of the booking cycle modal
  const [showBookingCycleModal, setShowBookingCycleModal] = useState(false);

  // Fetch booking cycle data when the modal is opened
  const { data: bookingCycleData, isFetching: isBookingCycleDataFetching } =
    useGetQuery(
      ['bookingCycleData', bookingId],
      `/bookings/booking-cycle/${bookingId}`,
      {
        enabled: showBookingCycleModal
      }
    );

  /**
   * Opens the booking cycle modal.
   */
  function handleOpenBookingCycleModal() {
    setShowBookingCycleModal(true);
  }

  /**
   * Closes the booking cycle modal.
   */
  function handleCloseBookingCycleModal() {
    setShowBookingCycleModal(false);
  }

  return (
    <>
      {/* Booking Cycle Button */}
      <div className="card py-3">
        <div className="d-flex justify-content-evenly gap-2 custom-button">
          <button className="btn" onClick={handleOpenBookingCycleModal}>
            LOGS OF BOOKING
          </button>
        </div>
      </div>

      {/* Booking Cycle Modal */}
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

