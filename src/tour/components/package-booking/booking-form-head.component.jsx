import { useNavigate } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import { PACKAGE_BOOKING } from '../../constants/constants';

export const BookingFormHead = ({
  bookingId,
  inquiryId,
  setSelectedPackage = () => {},
  setFetchedFormData = () => {},
  setSelectedBooking = () => {}
}) => {
  const navigate = useNavigate();

  // this is invoked by query parameter "inquiryId"
  // fetches booking data by inquiry id
  // this response data has to be the same format as fetched by bookingId
  const { data: inquiryData } = useGetQuery(
    ['booking-form-data', inquiryId],
    `/tourInquiries/${inquiryId}`,
    {
      refetchOnMount: true,
      onSuccess: (data) => {
        // setTourInquirySearchTerm(data?.inquiryNumber);
        setFetchedFormData(data);
        setSelectedPackage({
          id: data?.tourPackageId,
          code: data?.packageCode,
          name: data?.packageName
        });
      },
      onError: () => {
        navigate(PACKAGE_BOOKING);
      },
      enabled: !!inquiryId
    }
  );

  // this is invoked by query parameter "bookingId"
  // fetches booking data by booking id
  // this response data has to be the same format as fetched by inquiryId
  const { data: bookingData } = useGetQuery(
    ['booking-form-data', bookingId],
    `/tourBookings/${bookingId}`,
    {
      refetchOnMount: true,
      onSuccess: (data) => {
        // setTourInquirySearchTerm(data?.inquiryNumber);
        // setTourBookingSearchTerm(data?.bookingNumber);

        setFetchedFormData(data);
        setSelectedPackage({
          id: data?.tourPackageId,
          code: data?.packageCode,
          name: data?.packageName
        });
        setSelectedBooking({
          id: data?.id,
          businessId: data?.bookingNumber
        });
      },
      onError: () => {
        navigate(PACKAGE_BOOKING);
      },
      enabled: !!bookingId
    }
  );

  return (
    <div>
      <div className="d-flex justify-content-end my-4">
        <CreateOrBackToList
          type="back-to-list"
          path={
            bookingData?.id
              ? '/booked-package'
              : inquiryData?.inquiryType === 1
                ? '/general-inquiry'
                : '/tour-package-inquiry'
          }
        />
      </div>

      {/* Search Info Section */}
      <div className="card">
        <AppCardHeader title="Search Info" />

        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              {inquiryData?.inquiryNumber || bookingData?.inquiryNumber ?
                <div className="col-xl-6 row  align-content-center">
                  <label className="col-lg-4 fs-5">
                    Inquiry ID
                  </label>
                  <p className="col-lg-8 p-0 fw-semibold">{inquiryData?.inquiryNumber ?? bookingData?.inquiryNumber}</p>
                </div>
                : null}
              {bookingData?.bookingNumber ?
                <div className="col-xl-6 row  align-content-center">
                  <label className="col-lg-4 fs-5">
                    Booking ID
                  </label>
                  <p className="col-lg-8 p-0 fw-semibold">{bookingData?.bookingNumber}</p>
                </div>
                : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

