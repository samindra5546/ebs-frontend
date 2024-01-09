import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import { dateFormatter } from '../../../../../utilities/dateFormatter';
import ReactSelectInputController from '../../../../../common/components/FormComponents/ReactSelectInputController';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import FilterFormBuilder from '../../../../../common/components/FormComponents/FilterFormBuilder';
import CustomTable from '../../../../components/Common/TableComponents/CustomTable';
import TablePagination from '../../../../components/Common/TableComponents/TablePagination';
import DatePickerController from '../../../../../common/components/FormComponents/DatePickerController';
import { downloadExcelCsvFile } from '../../../../helpers/downloadExelCsvFile';

const PaymentSummaryReport = () => {
  const [queryFilters, setQueryFilters] = useState('serviceId=0');
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const { data: { data: allServices = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForService'
  ]);
  const { data: { data: allStatus = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForPaymentStatus'
  ]);

  const [downloadTypes] = useState([
    { id: 'excel', name: 'Excel' },
    { id: 'csv', name: 'CSV' }
  ]);

  const keyValuePairs = queryFilters.split('&');
  const resultObject = {};
  keyValuePairs.forEach((pair) => {
    const [key, value] = pair.split('=');
    resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
  });

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType) => {
    downloadExcelCsvFile({
      payload: { ...resultObject, type: downloadType },
      apiEndoint: '/api/Report/GetPaymentSummaryReportNExport',
      fileName: 'PaymentSummaryReport',
      type: downloadType
    });
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL No',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'requestCode',
      headerName: 'bookingId'
    },
    {
      field: 'serviceName'
    },
    {
      field: 'bookingDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'supplierName'
    },
    {
      field: 'numberOfTravelers'
    },
    {
      field: 'customerName',
      headerName: 'Name of Customer (Booking)'
    },
    {
      field: 'phone',
      headerName: 'Contact Info (Booking)'
    },
    {
      field: 'netInvoiceAmount',
      headerName: 'totalServiceAmount'
    },
    {
      field: 'totalPaidAmount',
      headerName: 'Total Paid'
    },
    {
      field: 'totalDueAmount',
      headerName: 'totalDue'
    },
    {
      field: 'totalSupplierCost',
      headerName: 'supplierPayment'
    },
    {
      field: 'grossMargin'
    },
    {
      field: 'paymentStatus',
      headerName: 'Status'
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
      name: 'BookingOrRequestID',
      inputProps: {
        required: true
      }
    },
    {
      name: 'fromDate',
      headerName: 'From Date (Booking)',
      controller: DatePickerController,
      inputProps: {
        required: true,
        dateOnly: true
      }
    },
    {
      name: 'toDate',
      headerName: 'To Date (Boooking)',
      controller: DatePickerController,
      inputProps: {
        required: true,
        dateOnly: true
      }
    },
    {
      name: 'BookingStatus',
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
      `/api/PaymentReceive/GetPaymentSummaryReport?PageNumber=${page}&PageSize=${size}&${queryFilters}`,
      queryFilters
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  return (
    <div>
      <PageTitle activeMenu="Payment Summary Report" motherMenu="Payment" />

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">Payment Summary Report</h4>
            <div className="form-group  d-flex gap-2">
              <div className="">
                <select
                  className="form-select"
                  id="downloadType"
                  name="downloadType"
                  disabled={!allCodPaymentData?.data}
                  value={''}
                  onChange={(e) => {
                    reportDonwloadhandler(e.target.value);
                  }}>
                  <option value={''} hidden>
                    Download As
                  </option>
                  {downloadTypes?.map(({ name = '', id = '' }) => (
                    <option value={id} key={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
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
