import Loader from '../../../../flight/components/SharedLayouts/Loader';
import CustomModal from '../../../../shared/components/CustomModal';
import { getTruePropertiesAsNormalCase } from '../../../utils';
import { HotelBookingPreview } from '../booking-preview/HotelBookingPreview';

export const HotelBookingDetailsModal = ({
  showBookingDetailsModal,
  onCloseBookingDetailsModal,
  bookingDetailsData,
  isLoading
}) => {
  return (
    <CustomModal
      title="Booking details"
      showModal={showBookingDetailsModal}
      onClose={onCloseBookingDetailsModal}>
      <BookingDetailsContent isLoading={isLoading} data={bookingDetailsData} />
    </CustomModal>
  );
};

export function BookingDetailsContent({ isLoading, data, refundAction }) {
  if (isLoading) return <LoadingUI />;
  if (!data) return <NoDataUI />;

  return (
    <HotelBookingPreview
      {...bookingDetailsDTO({ data })}
      refundAction={refundAction}
    />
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

function bookingDetailsDTO({ data }) {
  if (!data) return null;

  const {
    // Booking
    bookingNumber = null,
    bookingDate = null,
    bookingStatus = null,

    // Customer
    customerInfo: customer = {},

    // Hotel
    hotelDetails = {},
    checkInDate = null,
    checkOutDate = null,

    // Price
    priceSummary = {},

    // Room
    roomDetails = [],

    // Additional Request
    additionalRequest = null,

    // customer note
    customerNote = null,

    // booking purpose
    bookingPurpose = null,

    // Others
    noOfAdults = null,
    noOfChildren = null,
    noOfNights = null,
    noOfRooms = null,

    // Content
    cancellationPolicies = []
  } = data;

  const bookingInfo = {
    bookingNumber: bookingNumber,
    bookingDate: bookingDate,
    bookingStatus: bookingStatus
  };

  const customerInfo = {
    customerName: customer?.name,
    customerEmail: customer?.email,
    customerContact: customer?.contactNumber,
    noOfAdult: noOfAdults,
    noOfChild: noOfChildren
  };

  const hotelInfo = {
    name: hotelDetails?.name,
    location: hotelDetails?.address,
    rating: hotelDetails?.ratings,
    email: hotelDetails?.email,
    checkInDate: checkInDate,
    checkOutDate: checkOutDate,
    noOfNights: noOfNights
  };

  const roomInfo =
    roomDetails && Array.isArray(roomDetails)
      ? roomDetails.map((room) => {
          return {
            name: room?.roomName,
            type: room?.roomType,
            cancellationPolicy: room?.refundType,
            board: room?.boardType,
            noOfRooms: room?.noOfRooms
          };
        })
      : undefined;

  const additionalRequestInfo = getTruePropertiesAsNormalCase(
    additionalRequest || {}
  );

  const bookingPurposeInfo = bookingPurpose || 'Not specified';

  const customerNoteInfo = customerNote || 'No note provided';

  const priceSummaryInfo = {
    product: 'Hotel',
    noOfRooms: noOfRooms,
    totalRackRate: priceSummary?.totalRackRate,
    totalHotelOfferPercentage: priceSummary?.hotelOfferPercentage,
    totalHotelOfferAmount: priceSummary?.hotelOfferAmount,
    totalTaxesAndFees: priceSummary?.taxAndFees,
    subTotal: priceSummary?.subTotal,
    couponCode: priceSummary?.hotDealsCode,
    couponDiscountAmount: priceSummary?.hotDealsAmount,
    convenienceFee: priceSummary?.convenienceFee,
    emiFee: priceSummary?.customerEmiChargedAmount,
    emiMonth: priceSummary?.emiTenureInMonths,
    grandTotal: priceSummary?.grandTotal,
    currencyCode: priceSummary?.currencyCode
  };

  const paymentDetailsInfo = {
    totalPaid: priceSummary?.totalPaid,
    paymentMethodName: priceSummary?.paymentMethod,
    refundAmount: priceSummary?.refundAmount,
    transactionId: priceSummary?.transactionId,
    currencyCode: priceSummary?.currencyCode,
    cancellationChargeAmount: priceSummary?.cancellationChargeAmount,
    gatewayChannelName: priceSummary?.gatewayChannelName,
    paymentGatewayTrackingId: priceSummary?.paymentGatewayTrackingId,
    merchantReferenceId: priceSummary?.merchantReferenceId
  };

  return {
    bookingInfo,
    customerInfo,
    hotelInfo,
    roomInfo,
    priceSummaryInfo,
    paymentDetailsInfo,
    cancellationPolicies,
    additionalRequest: additionalRequestInfo,
    bookingPurpose: bookingPurposeInfo,
    customerNote: customerNoteInfo
  };
}
