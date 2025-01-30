import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import copyToClipboard from '../../../flight/helpers/copyToClipboard';
import { prettyDateTime } from '../../../utilities/dateFormatter';

const PaymentGatewayRequestLogTable = ({ data, dataLoading, page, size }) => {
  const CommonRequestResponseBodyColumn = ({ value }) => {
    return value ? (
      <div className="d-flex gap-2 align-items-center">
        <span>{value ? value?.slice(0, 12) + '...' : 'N/A'}</span>
        <button
          title="Click to copy"
          onClick={() => copyToClipboard(value)}
          className="btn btn-primary shadow btn-xs sharp me-1">
          <i className="fa-solid fa-copy"></i>
        </button>
      </div>
    ) : (
      <div>N/A</div>
    );
  };

  // Table Columns
  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'serviceName'
    },
    {
      field: 'bookingCode'
    },
    {
      field: 'trackingId'
    },
    {
      field: 'paymentOrderId'
    },
    {
      field: 'checkoutDate',
      renderCell: ({ value }) => prettyDateTime(value)
    },
    {
      field: 'verifyDate',
      renderCell: ({ value }) => prettyDateTime(value)
    },
    {
      field: 'paymentStatusName'
    },
    {
      field: 'checkoutRequestBody',
      renderCell: ({ value }) => (
        <CommonRequestResponseBodyColumn value={value} />
      )
    },
    {
      field: 'checkoutResponseBody',
      renderCell: ({ value }) => (
        <CommonRequestResponseBodyColumn value={value} />
      )
    },
    {
      field: 'verifyRequestBody',
      renderCell: ({ value }) => (
        <CommonRequestResponseBodyColumn value={value} />
      )
    },
    {
      field: 'verifyResponseBody',
      renderCell: ({ value }) => (
        <CommonRequestResponseBodyColumn value={value} />
      )
    },
    {
      field: 'checkOutTokenRequestBody',
      renderCell: ({ value }) => (
        <CommonRequestResponseBodyColumn value={value} />
      )
    },
    {
      field: 'checkOutTokenResponse',
      renderCell: ({ value }) => (
        <CommonRequestResponseBodyColumn value={value} />
      )
    },
    {
      field: 'verifyTokenRequestBody',
      renderCell: ({ value }) => (
        <CommonRequestResponseBodyColumn value={value} />
      )
    },
    {
      field: 'verifyTokenResponse',
      renderCell: ({ value }) => (
        <CommonRequestResponseBodyColumn value={value} />
      )
    }
  ];

  return (
    <div className="table-container">
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />
      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </div>
  );
};

export default PaymentGatewayRequestLogTable;
