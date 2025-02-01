import { useQuery } from '@tanstack/react-query';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import PaymentGatewayRequestLogTable from '../components/AdminPanel/PaymentGatewayRequestLogTable';

const PaymentGatewayRequestLog = () => {
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  const {
    data: { data: paymentGatewayRequestData = {} } = {},
    isLoading: paymentGatewayRequestLoading,
    refetch: refetchPaymentGatewayRequest
  } = useQuery(
    [
      `/api/AuditLog/GetAllPaymentGatewayRequest?PageNumber=${page}&PageSize=${size}&code=${searchParam}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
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
