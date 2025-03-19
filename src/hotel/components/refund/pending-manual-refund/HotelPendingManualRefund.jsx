import { useParams } from 'react-router-dom';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { useGetQuery } from '../../../../shared/api/Mutations';
import { BookingDetailsContent } from '../../Reservation/Extranet/HotelBookingDetailsModal';
import { useState } from 'react';
import { HotelPendingManualRefundModal } from './HotelPendingManualRefundModal';
import {
  HOTEL_REFUND_STATUS,
  REFUND_ACTION_BUTTONS_LABEL
} from '../../../constants/constants';
import { HotelBookingCycle } from '../../booking-cycle/BookingCycle';

const HotelPendingManualRefund = () => {
  const { id } = useParams();

  if (!id) {
    return null;
  }

  const [showApprovedModal, setShowApprovedModal] = useState(false);

  const {
    data: bookingDetailsData,
    isFetching: isBookingDetailsDataFetching,
    refetch
  } = useGetQuery(['bookingDetailsData', id], `/bookings/${id}`, {
    enabled: !!id
  });

  function handleOpenApprovedModal() {
    setShowApprovedModal(true);
  }

  function handleCloseApprovedModal() {
    setShowApprovedModal(false);
  }

  const disabledAction =
    bookingDetailsData?.refundStatus === HOTEL_REFUND_STATUS.APPROVED;

  return (
    <>
      <PageTitle
        activeMenu="Hotel Pending Manual Refund List"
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
                  onClick={handleOpenApprovedModal}>
                  {REFUND_ACTION_BUTTONS_LABEL?.approve}
                </button>
              </div>
            }
          />
        </div>
      </div>

      {showApprovedModal && (
        <HotelPendingManualRefundModal
          id={id}
          onClose={handleCloseApprovedModal}
          showModal={showApprovedModal}
          refetch={refetch}
        />
      )}
    </>
  );
};

export default HotelPendingManualRefund;

