import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import { prettyDateTime } from '../../../../../utilities/dateFormatter';
import ReactSelectInputController from '../../../../../common/components/FormComponents/ReactSelectInputController';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import FilterFormBuilder from '../../../../../common/components/FormComponents/FilterFormBuilder';
import CustomTable from '../../../../components/Common/TableComponents/CustomTable';
import TablePagination from '../../../../components/Common/TableComponents/TablePagination';
import DatePickerController from '../../../../../common/components/FormComponents/DatePickerController';
import * as yup from 'yup';

const PaymentSummaryReport = () => {
  const [queryFilters, setQueryFilters] = useState();
  const [paymnetId, setPaymentId] = useState(null);
  console.log(paymnetId);
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const { data: { data: allServices = [] } = {} } = useQuery([
    '/api/Payment/allServices'
  ]);
  const { data: { data: allStatus = [] } = {} } = useQuery([
    '/api/Payment/allStatus'
  ]);

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL No',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'bookingId'
    },
    {
      field: 'bookingDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'serviceName'
    },
    {
      field: 'bookingDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'supplierName'
    },
    {
      field: 'numberOfTravellers'
    },
    {
      field: 'customerName',
      headerName: 'Name of Customer (Booking)'
    },
    {
      field: 'contact',
      headerName: 'Contact Info (Booking)'
    },
    {
      field: 'totalServiceAmount'
    },
    {
      field: 'totalPaid'
    },
    {
      field: 'totalDue'
    },
    {
      field: 'supplierPayment'
    },
    {
      field: 'grossMargin'
    },
    {
      field: 'status'
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          !row?.isCashReceived && (
            <div className="d-flex gap-1 justify-content-center">
              <button
                className="btn btn-secondary shadow btn-xs sharp me-1"
                title="Mark As Payment"
                onClick={() => handleIPaymentUpdate(row?.id)}>
                <i className="fa-solid fa-money-check-dollar"></i>
              </button>
            </div>
          )
        );
      }
    }
  ];

  const searchFields = [
    {
      label: 'Select Service',
      name: 'serviceId',
      controller: ReactSelectInputController,
      inputProps: {
        options: allServices,
        isClearable: true,
        required: true
      }
    },
    {
      name: 'requestId',
      inputProps: {
        required: true
      }
    },
    {
      name: 'bookingDate',
      controller: DatePickerController,
      inputProps: {
        required: true
      }
    },
    {
      name: 'status',
      controller: ReactSelectInputController,
      inputProps: {
        options: allStatus,
        isClearable: true
      }
    }
  ];

  const {
    data: { data: allCodPaymentData = {} } = {},
    isLoading: allCodPaymentLoading
  } = useQuery(
    [
      `/api/CashOnDeliveryPaymentReceive/GetPaymentReceiveList?PageNumber=${page}&PageSize=${size}&${queryFilters}`,
      queryFilters
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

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
      //   await mutationAync();
    }
    setPaymentId(null);
  };

  return (
    <div>
      <PageTitle activeMenu="Payment Received" motherMenu="Configuration" />

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">Payment Received</h4>
          </div>
          <FilterFormBuilder
            show={true}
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

export default PaymentSummaryReport;

