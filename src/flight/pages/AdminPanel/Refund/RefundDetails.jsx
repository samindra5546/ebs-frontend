import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useState } from 'react';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../../../common/components/FormComponents/FilterFormBuilder';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import CustomTable from '../../../components/Common/TableComponents/CustomTable';
import TablePagination from '../../../components/Common/TableComponents/TablePagination';
import SendRefundDetailsEmail from '../../../components/RefundPayment/RefundDetails/SendRefundDetailsEmail';
import PageTitle from '../../../components/SharedLayouts/PageTitle';

const RefundDetails = () => {
  const [refundForMail, setRefundForMail] = useState(null);
  const [searchQueryFilter, setSearchQueryFilter] = useState('');
  const { page, size } = useUrlPagination();

  const {
    data: { data: refundDetailsList = {} } = {},
    isLoading: refundDetailsListLoading
  } = useQuery(
    [
      `/api/ManualRefund/GetManualRefundDetails?PageNumber=${page}&PageSize=${size}&${searchQueryFilter}`
    ],
    {
      enabled: !!searchQueryFilter
    }
  );

  const { data: { data: serviceOptions = [] } = {} } = useQuery([
    '/api/ManualRefund/GetDropdownForService'
  ]);

  const { data: { data: paymentDateSelectionOptions = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetPaymentDateSelection'
  ]);

  const refundDetailsQuerySchema = yup.object({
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
    DateSelection: yup
      .number()
      .typeError('This field is required')
      .required('This field is required')
  });

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDT00:00:00').concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z'),
    DateSelection: 1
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
      name: 'DateSelection',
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
      name: 'BookingOrRequestId'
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
      headerName: 'Booking Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'servicename',
      headerName: 'Service Name'
    },
    {
      field: 'cancellationdate',
      headerName: 'Cancel Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'customername',
      headerName: 'Customer Name'
    },
    {
      field: 'phone',
      headerName: 'Contact Info'
    },
    {
      field: 'refunddate',
      headerName: 'Refund Date',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'paymentmethodname',
      headerName: 'Refund Method'
    },
    {
      field: 'refundamount',
      headerName: 'Refund Amount'
    },
    {
      field: 'refundreason',
      headerName: 'Refund Reason'
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-warning shadow btn-xs sharp"
              title="Send Email"
              onClick={() => setRefundForMail(row)}>
              <i className="fas fa-envelope"></i>
            </button>
          </div>
        );
      }
    }
  ];

  return (
    <>
      <PageTitle activeMenu="Refund Details" motherMenu="Refund" />

      <div className="card">
        <div className="card-header d-block border-0">
          <h4 className="card-title">Refund Details</h4>
          <FilterFormBuilder
            show
            defaultValues={defaultValues}
            validationSchema={refundDetailsQuerySchema}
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
              data={refundDetailsList?.data}
              tableLoading={!!searchQueryFilter && refundDetailsListLoading}
            />

            <TablePagination
              totalPages={refundDetailsList?.totalPages}
              totalRecords={refundDetailsList?.totalRecords}
            />
          </div>
        </div>
      )}

      {!!refundForMail && (
        <SendRefundDetailsEmail
          open={!!refundForMail}
          handleClose={() => setRefundForMail(null)}
          refundDetails={refundForMail}
        />
      )}
    </>
  );
};

export default RefundDetails;
