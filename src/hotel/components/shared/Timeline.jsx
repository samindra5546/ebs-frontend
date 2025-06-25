import Loader from '../../../flight/components/SharedLayouts/Loader';
import { formatDateTimeWithShortMonthYear } from '../../../shared/utils/dateFormatter';
import { isValidUrl } from '../../utils';

/**
 * Timeline Component
 *
 * Displays logs in a timeline format.
 * Shows loading UI when data is being fetched or a no-data UI when logs are unavailable.
 *
 * @component
 * @param {Object} props - Component props
 * @param {boolean} props.isLoading - Indicates whether data is being loaded
 * @param {Array<Object>} [props.data] - logs data
 * @returns {JSX.Element} The rendered logs content
 */
const Timeline = ({ isLoading, data }) => {
  if (isLoading) return <LoadingUI />;
  if (!data) return <NoDataUI />;

  return (
    <div className="hotel-booking-log-timeline">
      {data && Array.isArray(data) && data.length > 0 && (
        <ul className="timeline">
          {data.map((log, index) => (
            <li key={index} className="timeline-item">
              {/* Display header if available */}
              {log?.header && <p className="stage">{log.header}</p>}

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
};

/**
 * LoadingUI Component
 *
 * Displays a loader when data is being fetched.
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
 * Displays a "No data found" message when there are no logs.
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

export default Timeline;

