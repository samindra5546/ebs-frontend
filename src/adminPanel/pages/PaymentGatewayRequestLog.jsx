import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import { convertToTitleCase } from '../../utilities/helperUtils';
import PaymentGatewayRequestLogTable from '../components/AdminPanel/PaymentGatewayRequestLogTable';

const PaymentGatewayRequestLog = () => {
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  const [serviceCode, setServiceCode] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');

  const { data: { data: b2cServiceCodes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForB2CServiceCode',
    serviceCode
  ]);

  const { data: { data: paymentStatuses = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPaymentStatus',
    serviceCode
  ]);

  const {
    data: { data: paymentGatewayRequestData = {} } = {},
    isLoading: paymentGatewayRequestLoading,
    refetch: refetchPaymentGatewayRequest
  } = useQuery(
    [
      `/api/AuditLog/GetAllPaymentGatewayRequest?PageNumber=${page}&PageSize=${size}&code=${searchParam}&service=${serviceCode}&status=${paymentStatus}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );
  return (
    <>
      <PageTitle
        activeMenu="Payment Gateway Request Log"
        motherMenu="System Logs"
      />

      <PermissionWrapper componentCode={AdminComponentCode?.View}>
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Payment Gateway Request Log List</h4>
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <div>
                <select
                  className="form-select"
                  id="val-status"
                  value={serviceCode}
                  onChange={(e) => setServiceCode(e.target.value)}>
                  <option value="">B2C Service</option>
                  {b2cServiceCodes?.length ? (
                    b2cServiceCodes.map(({ name = '', id }) => (
                      <option value={id} key={id}>
                        {convertToTitleCase(name)}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled className="text-center">
                      No options available
                    </option>
                  )}
                </select>
              </div>
              <div>
                <select
                  className="form-select"
                  id="val-status"
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}>
                  <option value="">Payment Status</option>
                  {paymentStatuses?.length ? (
                    paymentStatuses.map(({ name = '', id }) => (
                      <option value={id} key={id}>
                        {convertToTitleCase(name)}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled className="text-center">
                      No options available
                    </option>
                  )}
                </select>
              </div>
              <TableSearchBar
                placeholderText={'Enter Booking Code or Tracking ID'}
              />
            </div>
          </div>

          <div className="card-body table-container">
            <PaymentGatewayRequestLogTable
              data={paymentGatewayRequestData}
              dataLoading={paymentGatewayRequestLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={refetchPaymentGatewayRequest}
            />
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default PaymentGatewayRequestLog;
