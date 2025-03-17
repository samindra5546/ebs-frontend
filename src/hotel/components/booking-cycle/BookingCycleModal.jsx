import Loader from '../../../flight/components/SharedLayouts/Loader';
import CustomModal from '../../../shared/components/CustomModal';
import { formatDateTimeWithShortMonthYear } from '../../../shared/utils/dateFormatter';
import { isValidUrl } from '../../utils';

export const HotelBookingCycleModal = ({
  showBookingCycleModal,
  onCloseBookingCycleModal,
  bookingCycleData,
  isLoading
}) => {
  return (
    <CustomModal
      title="Hotel booking logs"
      showModal={showBookingCycleModal}
      onClose={onCloseBookingCycleModal}>
      <HotelBookingCycleContent isLoading={isLoading} data={bookingCycleData} />
    </CustomModal>
  );
};

// stageName: 'Booking',
//     date: '2025-03-12T05:48:02.173684',
//     description: "Ramada by Wyndham Cox's Bazar1 Booking Id:HB20250312YM53HX"
// attachment: "https://cdn.firsttrip.com/otaHotelUpload/refundAttachment/202503/1742187521865_1_aws_HB202502110OW6MG.pdf"

function HotelBookingCycleContent({ isLoading, data }) {
  if (isLoading) return <LoadingUI />;
  if (!data) return <NoDataUI />;

  return (
    <div className="hotel-booking-log-timeline">
      {data && Array.isArray(data) && !!data.length && (
        <ul className="timeline">
          {data.map((log, index) => (
            <li key={index} className="timeline-item">
              {log?.stageName && <p className="stage">{log?.stageName}</p>}

              {log?.date && (
                <p className="date">
                  {formatDateTimeWithShortMonthYear(log?.date)}
                </p>
              )}

              {log?.description && (
                <p className="description">{log?.description}</p>
              )}

              {log?.attachment && isValidUrl(log?.attachment) && (
                <a
                  href={log?.attachment}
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

function LoadingUI() {
  return (
    <div className="booking-preview-loading-wrapper">
      <Loader size={80} />
    </div>
  );
}

function NoDataUI() {
  return (
    <div className="booking-preview-no-data-wrapper">
      <p className="no-data-title">No data found</p>
    </div>
  );
}

