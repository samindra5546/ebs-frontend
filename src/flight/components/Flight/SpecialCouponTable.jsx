import PropTypes from 'prop-types';
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { deleteConfirmation } from '../../helpers/swalConfirmations';
import useFlightDelete from '../../hooks/useFlightDelete';
import CustomTable from '../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../Common/TableComponents/TablePagination';
import Loader from '../SharedLayouts/Loader';

const SpecialCouponTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  reset,
  id,
  setId
}) => {
  const [couponId, setCouponId] = useState('');

  // Delete mutation
  const { mutate: couponDeleteMutate, isLoading: couponDeleteLoading } =
    useFlightDelete({
      endpoint: `/api/SpecialCoupon/Delete`,
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
        setCouponId('');
      }
    });

  // Delete Handler
  const couponDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCouponId(id);
          couponDeleteMutate(id);
        }
      });
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'code',
      headerName: 'Code',
      headerClasses: ' sticky-col-left',
      bodyClasses: ' sticky-col-left'
    },
    {
      field: 'discountRate',
      headerName: 'Discount Rate'
    },
    {
      field: 'maximumDiscountAmount',
      headerName: 'Maximum Discount'
    },
    {
      field: 'validFrom',
      headerName: 'Valid From',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'validTo',
      headerName: 'Valid To',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'activationStart',
      headerName: 'Activation Start',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'activationEnd',
      headerName: 'Activation End',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },

    {
      field: 'isAllowWithCoupon',
      headerName: 'Coupon Allowed',
      bodyClasses: 'text-center ',
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> YES
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> NO
          </div>
        )
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={FlightComponentCode?.Update}>
            <button
              onClick={() => setId(row?.id)}
              className="btn btn-success shadow btn-xs sharp me-1"
              disabled={row?.id === couponId}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>

          {couponDeleteLoading && id === row?.id ? (
            <Loader />
          ) : (
            <PermissionWrapper componentCode={FlightComponentCode?.Delete}>
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  setCouponId(row?.id);
                  couponDeleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            </PermissionWrapper>
          )}
        </div>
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

SpecialCouponTable.propTypes = {
  data: PropTypes.object,
  dataLoading: PropTypes.bool,
  page: PropTypes.number,
  size: PropTypes.number,
  refetch: PropTypes.func,
  reset: PropTypes.func,
  id: PropTypes.number,
  setId: PropTypes.func,
};

export default SpecialCouponTable;
