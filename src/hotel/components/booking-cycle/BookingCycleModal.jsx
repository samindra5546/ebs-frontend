import Loader from '../../../flight/components/SharedLayouts/Loader';
import { useGetQuery } from '../../../shared/api/Mutations';
import CustomModal from '../../../shared/components/CustomModal';
import { formatDateTimeWithShortMonthYear } from '../../../shared/utils/dateFormatter';
import { isValidUrl } from '../../utils';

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
  const { data: bookingCycleData, isFetching: isLoading } =
    useGetQuery(
      ['bookingCycleData', bookingId],
      `/bookings/booking-cycle/${bookingId}`,
      {
        enabled: !!bookingId
      }
    );
  return (
    <CustomModal
      title="Hotel booking logs"
      showModal={showBookingCycleModal}
      onClose={onCloseBookingCycleModal}>
      <HotelBookingCycleContent isLoading={isLoading} data={bookingCycleData} />
    </CustomModal>
  );
};

/**
 * HotelBookingCycleContent Component
 *
 * Displays booking cycle logs in a timeline format.
 * Shows loading UI when data is being fetched or a no-data UI when logs are unavailable.
 *
 * @component
 * @param {Object} props - Component props
 * @param {boolean} props.isLoading - Indicates whether data is being loaded
 * @param {Array<Object>} [props.data] - Booking cycle logs data
 * @returns {JSX.Element} The rendered booking logs content
 */
function HotelBookingCycleContent({ isLoading, data }) {
  if (isLoading) return <LoadingUI />;
  if (!data) return <NoDataUI />;

  return (
    <div className="hotel-booking-log-timeline">
      {data && Array.isArray(data) && data.length > 0 && (
        <ul className="timeline">
          {data.map((log, index) => (
            <li key={index} className="timeline-item">
              {/* Display stage name if available */}
              {log?.stageName && <p className="stage">{log.stageName}</p>}

              {/* Format and display log date if available */}
              {log?.date && (
                <p className="date">
                  {formatDateTimeWithShortMonthYear(log.date)}
                </p>
              )}

              {/* Display log description if available */}
              {log?.description && (
                <p className="description">{log.description}</p>
              )}

              {/* Display attachment link if valid */}
              {log?.attachment && isValidUrl(log.attachment) && (
                <a
                  href={log.attachment}
                  target="_blank"
                  rel="noreferrer"
                  className="view-attachment btn btn-xs btn-secondary d-inline-flex align-items-center justify-content-center">
                  View Attachment
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * LoadingUI Component
 *
 * Displays a loader when booking cycle data is being fetched.
 *
 * @component
 * @returns {JSX.Element} The loading UI
 */
function LoadingUI() {
  return (
    <div className="booking-preview-loading-wrapper">
      <Loader size={80} />
    </div>
  );
}

/**
 * NoDataUI Component
 *
 * Displays a "No data found" message when there are no booking cycle logs.
 *
 * @component
 * @returns {JSX.Element} The no-data UI
 */
function NoDataUI() {
  return (
    <div className="booking-preview-no-data-wrapper">
      <p className="no-data-title">No data found</p>
    </div>
  );
}

