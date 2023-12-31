import React, { useState } from 'react';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import FilterFormBuilder from '../../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import { useQuery } from '@tanstack/react-query';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import Swal from 'sweetalert2';
import useCodUpdate from '../../hooks/useCodUpdate';

const CodPayment = () => {
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');
  const [paymnetId, setPaymentId] = useState(null);

  const { page, size, rollbackPageByRecords, searchParam } = useUrlPagination();

  const { data: { data: cashOnDeliveryUser = [] } = {} } = useQuery([
    '/api/CashOnDeliveryUser/DropdownForCashOnDeliveryUsers'
  ]);

  const isCashReceivedOptions = [
    {
      name: 'Yes',
      id: 'true'
    },
    {
      name: 'No',
      id: 'false'
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'bookingCode'
    },
    {
      field: 'bookingDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'ticketDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'airlinePNR'
    },
    {
      field: 'codUserName',
      headerName: 'COD User ID?'
    },
    {
      field: 'isCashReceived',
      headerName: 'Is Cash Received?',
      renderCell: ({ value }) => (value ? 'Yes' : 'No')
    },
    {
      field: 'cashReceivedByUserName',
      headerName: 'Cash Received By?'
    },
    {
      field: 'cashReceivedDate',
      headerName: 'Cash Received Date?',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'ticketPrice'
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-secondary shadow btn-xs sharp me-1"
              title="Mark As Payment"
              onClick={() => handleIPaymentUpdate(row?.id)}
              disabled={row?.isCashReceived}>
              <i className="fa-solid fa-money-check-dollar"></i>
            </button>
          </div>
        );
      }
    }
  ];

  const searchFields = [
    {
      label: 'Is Cash Received',
      name: 'isCashHandOver',
      controller: ReactSelectInputController,
      inputProps: {
        options: isCashReceivedOptions,
        isClearable: true
      }
    },
    {
      name: 'codUserId',
      controller: ReactSelectInputController,
      inputProps: {
        options: cashOnDeliveryUser,
        isClearable: true
      }
    }
  ];

  const {
    data: { data: allCodPaymentData = {} } = {},
    isLoading: allCodPaymentLoading,
    refetch
  } = useQuery(
    [
      `/api/CashOnDeliveryPaymentReceive/GetPaymentReceiveList?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`,
      queryFilters
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { mutateAsync: mutationAync } = useCodUpdate({
    endpoint: `/api/CashOnDeliveryPaymentReceive/PaymentReceiveUpdateForComplete?RequestId=${paymnetId}`,
    isMultiPart: true,
    onSuccess: () => {
      refetch();
    }
  });

  const handleIPaymentUpdate = async (id) => {
    if (!id) return;
    setPaymentId(id);

    const { isConfirmed } = await Swal.fire({
      title: 'Do you want to mark this payment as received?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });

    if (isConfirmed) {
      await mutationAync();
    }
    setPaymentId(null);
  };

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  return (
    <div>
      <PageTitle activeMenu="COD Payment" motherMenu="Configuration" />

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">COD Payment</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText="Booking Code" />
              <button
                className={`action-btn-rounded ${
                  show ? 'bg-danger' : 'bg-primary'
                }`}
                onClick={toggleFilterMenu}>
                <i
                  className={`fa ${
                    show ? 'fa-times' : 'fa-filter'
                  } text-white fs-5 d-block`}
                />
              </button>
            </div>
          </div>
          <FilterFormBuilder
            show={show}
            searchFields={searchFields}
            setQueryFilters={setQueryFilters}
          />
        </div>

        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={allCodPaymentData?.data}
            tableLoading={allCodPaymentLoading}
          />

          <TablePagination
            totalPages={allCodPaymentData?.totalPages}
            totalRecords={allCodPaymentData?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default CodPayment;

