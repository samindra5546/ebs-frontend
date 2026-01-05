import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import BookingInfoTable from '../components/AdminPanel/ManualRefund/BookingInfoTable';
import BookingSearchForm from '../components/AdminPanel/ManualRefund/BookingSearchForm';
import ManualRefundSubmission from '../components/AdminPanel/ManualRefund/ManualRefundSubmission';

const ManualRefund = () => {
  const [searchParam, setSearchParam] = useSearchParams();
  const serviceIdFromUrl = searchParam.get('serviceId') || '';
  const requestIdFromUrl = searchParam.get('requestId') || '';

  const [serviceId, setServiceId] = useState(serviceIdFromUrl);
  const [bookingId, setBookingId] = useState(requestIdFromUrl);

  const {
    data: { data: bookingData = {} } = {},
    isFetching: isBookingDataLoading,
    refetch: refetchBookingData
  } = useQuery(
    [
      `/api/ManualRefund/GetBookingInfoForRefund?ServiceId=${serviceId}&BookingOrRequestID=${bookingId}`
    ],
    {
      enabled: !!serviceId && !!bookingId,
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const clearBookingServiceIds = () => {
    setServiceId('');
    setBookingId('');
    setSearchParam({});
  };

  return (
    <>
      <PageTitle
        activeMenu="Manual Refund"
        motherMenu="Refund"
        isBack={requestIdFromUrl && serviceIdFromUrl}
      />

      <PermissionWrapper componentCode={AdminComponentCode.View}>
        <div className="card">
          <div className="card-header d-block pb-0">
            <h4 className="card-title">Manual Refund</h4>
            <BookingSearchForm
              clearBookingService={clearBookingServiceIds}
              setServiceId={setServiceId}
              setBookingId={setBookingId}
              disableActions={bookingId && isBookingDataLoading}
            />
          </div>
          <div className="card-body">
            <BookingInfoTable
              bookingData={bookingData}
              isLoading={isBookingDataLoading}
            />
          </div>
        </div>
        <PermissionWrapper componentCode={AdminComponentCode.Add}>
          {isBookingDataLoading ? (
            <CustomLoading fullscreen={false} />
          ) : (
            bookingData.id &&
            !bookingData?.refundAmount && (
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Manual Refund Details</h4>
                </div>
                <div className="card-body">
                  <ManualRefundSubmission
                    receiveAmount={bookingData?.receiveAmount}
                    serviceId={serviceId}
                    bookingOrRequestID={bookingId}
                    successCallback={refetchBookingData}
                    disableActions={!bookingId || !bookingData?.id}
                    maxRefundAmount={bookingData?.receiveAmount}
                  />
                </div>
              </div>
            )
          )}
        </PermissionWrapper>
      </PermissionWrapper>
    </>
  );
};

export default ManualRefund;
