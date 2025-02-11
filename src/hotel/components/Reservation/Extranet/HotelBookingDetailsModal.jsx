import CustomModal from '../../../../shared/components/CustomModal';
import { HotelBookingPreview } from '../booking-preview/HotelBookingPreview';

export const HotelBookingDetailsModal = ({
  showBookingDetailsModal,
  onCloseBookingDetailsModal,
  bookingDetailsData
}) => {
  if (!bookingDetailsData) {
    return null;
  }

  const {
    bookingInfo,
    customerInfo,
    hotelInfo,
    roomInfo,
    priceSummaryInfo,
    paymentDetailsInfo,
    cancellationPolicies
  } = bookingDetailsDTO({ data: bookingDetailsData });

  return (
    <CustomModal
      title="Booking details"
      showModal={showBookingDetailsModal}
      onClose={onCloseBookingDetailsModal}>
      <HotelBookingPreview
        bookingInfo={bookingInfo}
        customerInfo={customerInfo}
        hotelInfo={hotelInfo}
        roomInfo={roomInfo}
        priceSummaryInfo={priceSummaryInfo}
        paymentDetailsInfo={paymentDetailsInfo}
        cancellationPolicies={cancellationPolicies}
      />
    </CustomModal>
  );
};

function bookingDetailsDTO({ data }) {
  if (!data) return null;

  const {
    // Booking
    bookingNumber = null,
    bookingDate = null,
    bookingStatus = null,
    checkInDate = null,
    checkOutDate = null,

    // Content
    cancellationPolicies = [],

    // Customer info
    customerInfo: customer = {},

    // Hotel info
    hotelDetails = {},

    // Price info
    priceSummary,

    // Room info
    roomDetails,

    // Others
    noOfAdults = null,
    noOfChildren = null,
    noOfNights = null,
    noOfRooms = null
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
            // TODO: Need to discuss
            specialRequest: room?.specialRequest
          };
        })
      : undefined;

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
    grandTotal: priceSummary?.grandTotal,
    currencyCode: priceSummary?.currencyCode
  };

  const paymentDetailsInfo = {
    totalPaid: priceSummary?.totalPaid,
    paymentMethodName: priceSummary?.paymentMethod,
    refundAmount: priceSummary?.refundAmount,
    transactionId: priceSummary?.transactionId
  };

  return {
    bookingInfo,
    customerInfo,
    hotelInfo,
    roomInfo,
    priceSummaryInfo,
    paymentDetailsInfo,
    cancellationPolicies
  };
}

