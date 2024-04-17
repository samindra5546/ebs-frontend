import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../../../common/components/FormComponents/FilterFormBuilder';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import CustomTable from '../../../components/Common/TableComponents/CustomTable';
import TablePagination from '../../../components/Common/TableComponents/TablePagination';
import PageTitle from '../../../components/SharedLayouts/PageTitle';

const ToBeRefund = () => {
  const [searchQueryFilter, setSearchQueryFilter] = useState('');
  const { page, size } = useUrlPagination();
  const navigate = useNavigate();

  const {
    data: { data: allToBeRefund = {} } = {},
    isLoading: isAllToBeRefundLoading
  } = useQuery(
    [
      `/api/ManualRefund/GetAllToBeRefund?PageNumber=${page}&PageSize=${size}&${searchQueryFilter}`
    ],
    {
      enabled: !!searchQueryFilter
    }
  );

  const { data: { data: serviceOptions = [] } = {} } = useQuery([
    '/api/ManualRefund/GetDropdownForService'
  ]);

  const { data: { data: paymentMethodOptions = [] } = {} } = useQuery([
    '/api/PaymentMethod/DropdownForPaymentMethods'
  ]);

  const { data: { data: paymentDateSelectionOptions = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetPaymentDateSelection'
  ]);

  const toBeRefundSearchSchema = yup.object({
    fromDate: yup
      .string()
      .transform((value) =>
        value
          ? moment(value).utc().format('YYYY-MM-DDTHH:mm:ss').concat('Z')
          : ''
      )
      .required('From date is required')
      .test('minToday', 'From date can not greter than today', (value) =>
        value ? moment(value).isSameOrBefore(moment(), 'day') : true
      ),
    toDate: yup
      .string()
      .transform((value) =>
        value
          ? moment(value).utc().format('YYYY-MM-DDTHH:mm:ss').concat('Z')
          : ''
      )
      .required('To date is required')
      .test(
        'minFromDate',
        'To date can not be less than from date',
        (value, schema) =>
          !!value && !!schema?.parent?.fromDate
            ? moment(value).isSameOrAfter(moment(schema?.parent?.fromDate))
            : true
      ),
    PaymentDateSelection: yup
      .number()
      .typeError('This field is required')
      .required('This field is required')
  });

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDT00:00:00').concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z'),
    PaymentDateSelection: 1
  };

  const searchFields = [
    {
      name: 'fromDate',
      required: true,
      controller: DatePickerController
    },
    {
      name: 'toDate',
      required: true,
      controller: DatePickerController
    },
    {
      label: 'Date Range For',
      name: 'PaymentDateSelection',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: paymentDateSelectionOptions
      }
    },
    {
      label: 'Service Type',
      name: 'ServiceId',
      controller: SelectInputController,
      inputProps: {
        options: serviceOptions
      }
    },
    {
      name: 'BookingOrRequestID'
    },
    {
      label: 'Payment Method',
      name: 'PaymentMethodId',
      controller: SelectInputController,
      inputProps: {
        options: paymentMethodOptions
      }
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'requestcode',
      headerName: 'Booking/Request ID'
    },
    {
      field: 'bookingdate',
      headerName: 'Booking Date/Invoice Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'requestdate',
      headerName: 'Request Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'servicename',
      headerName: 'Service Name'
    },
    {
      field: 'serviceshortdescription',
      headerName: 'Service Short Description'
    },
    {
      field: 'bookingcanceldate',
      headerName: 'Booking Cancel Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'numberoftravelars',
      headerName: 'Traverlers Number',
      bodyClasses: 'text-center'
    },
    {
      field: 'customername',
      headerName: 'Booking Customer Name'
    },
    {
      field: 'phone',
      headerName: 'Contact Info'
    },
    {
      field: 'totalserviceamount',
      headerName: 'Total Service Amount'
    },
    {
      field: 'totalpaidamount',
      headerName: 'Total Paid Amount'
    },
    {
      field: 'totaldueamount',
      headerName: 'Total Due Amount'
    },
    {
      field: 'action',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-danger shadow btn-xs sharp"
              title="Refund"
              onClick={() =>
                navigate(
                  `/manual-refund?requestId=${row?.requestcode}&serviceId=${row?.serviceid}`
                )
              }>
              <i className="fas fa-money-bill-wave"></i>
            </button>
          </div>
        );
      }
    }
  ];

  return (
    <>
      <PageTitle activeMenu="To Be Refund" motherMenu="Refund" />

      <div className="card">
        <div className="card-header d-block border-0">
          <h4 className="card-title">To be Refund List</h4>
          <FilterFormBuilder
            show
            defaultValues={defaultValues}
            validationSchema={toBeRefundSearchSchema}
            setQueryFilters={setSearchQueryFilter}
            searchFields={searchFields}
            filterButtonText="Search"
          />
        </div>
      </div>

      {!!searchQueryFilter && (
        <div className="card">
          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allToBeRefund?.data}
              tableLoading={!!searchQueryFilter && isAllToBeRefundLoading}
            />

            <TablePagination
              totalPages={allToBeRefund?.totalPages}
              totalRecords={allToBeRefund?.totalRecords}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default ToBeRefund;
