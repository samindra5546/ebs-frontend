import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useState } from 'react';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import CustomTable from '../../../components/Common/TableComponents/CustomTable';
import TablePagination from '../../../components/Common/TableComponents/TablePagination';
import PageTitle from '../../../components/SharedLayouts/PageTitle';
import { downloadExcelCsvFile } from '../../../helpers/downloadExelCsvFile';
import ReportFilter from '../../Reports/ReportFilter';

const PaymentSummaryReport = () => {
  const [queryFilters, setQueryFilters] = useState('');
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const { data: { data: allServices = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForService'
  ]);
  const { data: { data: allStatus = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForPaymentStatus'
  ]);

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
    });
    const finalObject = {
      ...resultObject,
      fromDate: moment(resultObject.fromDate, 'YYYY-MM-DD HH:mm').format(
        'YYYY-MM-DDTHH:mm:ss.SSS'
      ),
      toDate: moment(resultObject.toDate, 'YYYY-MM-DD HH:mm').format(
        'YYYY-MM-DDTHH:mm:ss.SSS'
      )
    };

    downloadExcelCsvFile({
      payload: { ...finalObject, type: downloadType },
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
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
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
      headerName: 'Total Service Amount'
    },
    {
      field: 'totalPaidAmount',
      headerName: 'Total Paid'
    },
    {
      field: 'totalDueAmount',
      headerName: 'Total Due'
    },
    {
      field: 'totalSupplierCost',
      headerName: 'Supplier Payment'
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
      name: 'fromDate',
      label: 'From Date (Booking)',
      required: true,
      controller: DatePickerController,
      inputProps: {
        required: true
      }
    },
    {
      name: 'toDate',
      label: 'To Date (Boooking)',
      required: true,
      controller: DatePickerController,
      inputProps: {
        required: true
      }
    },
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
      name: 'paymentStatus',
      controller: ReactSelectInputController,
      inputProps: {
        options: allStatus,
        isClearable: true
      }
    }
  ];

  const {
    data: { data: allPaymentData = {} } = {},
    isLoading: allCodPaymentLoading
  } = useQuery(
    [
      `/api/PaymentReceive/GetPaymentSummaryReport?PageNumber=${page}&PageSize=${size}&${queryFilters}`,
      queryFilters
    ],
    {
      enabled: !!queryFilters,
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
          <h4 className="card-title">Payment Summary Report</h4>
        </div>
        <div className="card-body">
          <ReportFilter
            searchFields={searchFields}
            reportDonwloadhandler={reportDonwloadhandler}
            apiUrl={queryFilters}
            setApiUrl={setQueryFilters}
          />
        </div>
        {allPaymentData?.data && queryFilters && (
          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allPaymentData?.data}
              tableLoading={allCodPaymentLoading}
            />

            <TablePagination
              totalPages={allPaymentData?.totalPages}
              totalRecords={allPaymentData?.totalRecords}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSummaryReport;
