import { useGetQuery } from '../../../shared/api/Mutations';
import CustomModal from '../../../shared/components/CustomModal';
import Timeline from '../shared/Timeline';

/**
 * HotelBookingCycleModal Component
 *
 * This component displays a modal containing hotel booking logs.
 * It uses `CustomModal` and conditionally renders `HotelBookingCycleContent`
 * based on loading state and available data.
 *
 * @component
 * @param {Object} props - Component props
 * @param {boolean} props.showBookingCycleModal - Controls modal visibility
 * @param {Function} props.onCloseBookingCycleModal - Callback to close modal
 * @param {String} [props.bookingId] -Selected Booking Id
 */
export const HotelBookingCycleModal = ({
  showBookingCycleModal,
  onCloseBookingCycleModal,
  bookingId
}) => {
  //Capturing Booking Cycle data
  const { data: bookingCycleData, isFetching: isLoading } = useGetQuery(
    ['bookingCycleData', bookingId],
    `/bookings/booking-cycle/${bookingId}`,
    {
      enabled: !!bookingId,
      select: (data) => {
        // transforming data to match the expected format for the Timeline component
        return data?.map((log) => ({
          header: log.stageName,
          date: log.date,
          description: log.description,
          attachment: log.attachment
        }));
      }
    }
  );
  return (
    <CustomModal
      title="Hotel booking logs"
      showModal={showBookingCycleModal}
      onClose={onCloseBookingCycleModal}>
      <Timeline isLoading={isLoading} data={bookingCycleData} />
    </CustomModal>
  );
};

