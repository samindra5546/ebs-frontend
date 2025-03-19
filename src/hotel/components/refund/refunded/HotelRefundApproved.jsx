import { useParams } from 'react-router-dom';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { useGetQuery } from '../../../../shared/api/Mutations';
import { BookingDetailsContent } from '../../Reservation/Extranet/HotelBookingDetailsModal';
import { useState } from 'react';
import { HotelRefundApprovedModal } from './HotelRefundApprovedModal';
import {
  HOTEL_REFUND_STATUS,
  REFUND_ACTION_BUTTONS_LABEL
} from '../../../constants/constants';
import { HotelBookingCycle } from '../../booking-cycle/BookingCycle';

const HotelRefundApproved = () => {
  const { id } = useParams();

  if (!id) {
    return null;
  }

  const [showRefundModal, setShowRefundModal] = useState(false);

  const {
    data: bookingDetailsData,
    isFetching: isBookingDetailsDataFetching,
    refetch
  } = useGetQuery(['bookingDetailsData', id], `/bookings/${id}`, {
    enabled: !!id
  });

  function handleOpenRefundModal() {
    setShowRefundModal(true);
  }

  function handleCloseRefundModal() {
    setShowRefundModal(false);
  }

  const disabledAction =
    bookingDetailsData?.refundStatus === HOTEL_REFUND_STATUS.REFUNDED;

  return (
    <>
      <PageTitle
        activeMenu="Hotel Refund"
        motherMenu="Hotel Reservation List"
        isBack
      />

      {id && <HotelBookingCycle bookingId={id} />}

      <div className="card">
        <div className="card-body">
          <BookingDetailsContent
            data={bookingDetailsData}
            isLoading={isBookingDetailsDataFetching}
            refundAction={
              <div className="my-3 d-flex justify-content-center gap-3 custom-button flex-wrap">
                <button
                  className="btn"
                  disabled={disabledAction}
                  onClick={handleOpenRefundModal}>
                  {REFUND_ACTION_BUTTONS_LABEL?.refunded}
                </button>
              </div>
            }
          />
        </div>
      </div>

      {showRefundModal && (
        <HotelRefundApprovedModal
          id={id}
          onClose={handleCloseRefundModal}
          showModal={showRefundModal}
          refetch={refetch}
        />
      )}
    </>
  );
};

export default HotelRefundApproved;

