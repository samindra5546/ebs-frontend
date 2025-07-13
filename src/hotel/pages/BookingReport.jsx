import moment from 'moment';
import { Fragment, useEffect, useMemo, useState, useCallback } from 'react';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';
// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostFileMutation,
  usePostMutation
} from '../../shared/api/Mutations';
import { CustomTable } from '../../shared/components/table/CustomTable';
import { CustomDatePicker } from '../../shared/hook-form-components';
import useTableColumn from '../../shared/hooks/useTableColumn';
import useUrlPagination from '../../shared/hooks/useUrlPagination';
import ReportFilter from './ReportFilter';
import { createColumnHelper } from '@tanstack/react-table';
import { maxTwoDigitsAfterDecimal } from '../../tour/tour-utils/helperUtils';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import useHookForm from '../../shared/hooks/useHookForm';

const BookingReport = () => {
  // Hooks
  const { setPage } = useUrlPagination();

  // States
  const [apiUrl, setApiUrl] = useState('');
  const [filters, setFilters] = useState([]);
  const { page, size, setPagination } = useUrlPagination();

  // Mutations
  const { mutate: cpCreateMutate } = usePostFileMutation(
    '/report/booking/download',
    {}
  );

  // format number values in the table
  const formatTableNumber = (value) => {
    if (value === null || value === undefined) return value;

    return (
      <div className="text-end">
        {maxTwoDigitsAfterDecimal({ number: value })}
      </div>
    );
  };

  //download exel/CSV file handler
  const reportDownloadHandler = (downloadType, searchQuery) => {
    cpCreateMutate({
      ...searchQuery,
      ...(searchQuery.email == '' ? { email: null } : {}),
      reportFormat: downloadType.toUpperCase()
    });
  };

  // report date type list
  const { data: dateTypeList } = useGetQuery(
    ['date-type-list'],
    '/report/booking/dateTypes'
  );

  const {
    mutate: postBookingReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`/report/booking/view`, {
    onSuccess: (res) => {
      setPagination({
        pageNumber: res?.data?.number,
        pageSize: res?.data?.size,
        totalElements: res?.data?.totalElements
      });
    },
    isDisableToaster: page != 1
  });

  // Forms
  const defaultValues = {
    dateType: '',
    fromDate: '',
    toDate: '',
    bookingNumber: '',
    hotelName: '',
    email: '',
    contactNo: ''
  };

  const schema = yup.object({
    dateType: yup.string().required('Date Type is required'),
    fromDate: yup
      .string()
      .required('From Date is required')
      .test('minToday', 'From date cannot be greater than today', (value) =>
        value ? moment(value).isSameOrBefore(moment(), 'day') : true
      ),
    toDate: yup
      .string()
      .required('To Date is required')
      .test(
        'minFromDate',
        'To date cannot be less than from date',
        (value, schema) =>
          !!value && !!schema?.parent?.fromDate
            ? moment(value).isSameOrAfter(moment(schema?.parent?.fromDate))
            : true
      ),
    email: yup.string().trim().optional()
  });

  const { control, handleSubmit, reset, watch } = useHookForm({
    defaultValues,
    schema
  });

  const watchDateType = watch('dateType');

  // handle form reset
  const onFormReset = useCallback(() => {
    reset(defaultValues);
    setApiUrl('');
  }, [reset]);

  // formatting date type list for select input
  const formattedDateTypeList = useMemo(
    () =>
      dateTypeList?.map((item) => ({
        id: item.value,
        name: item.name
      })) || [],
    [dateTypeList]
  );

  const searchFields = [
    {
      name: 'dateType',
      controller: SelectInputController,
      required: true,
      inputProps: {
        options: formattedDateTypeList
      }
    },
    {
      name: 'fromDate',
      controller: CustomDatePicker,
      required: true,
      inputProps: {
        max: new Date(),
        dateOnly: true,
        hideLabel: true,
        disabled: !watchDateType
      }
    },
    {
      name: 'toDate',
      controller: CustomDatePicker,
      required: true,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999),
        dateOnly: true,
        hideLabel: true,
        disabled: !watchDateType
      }
    },
    {
      name: 'bookingNumber'
    },
    {
      name: 'hotelName'
    },
    {
      name: 'email'
    },
    {
      name: 'contactNo'
    }
  ];

  const onSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;

    let newData = {
      ...data,
      fromDate: data?.fromDate
        ? moment(data?.fromDate).format('YYYY-MM-DD')
        : '',
      toDate: data?.toDate ? moment(data?.toDate).format('YYYY-MM-DD') : '',
      email: data?.email ? data.email.trim() : null,
      contactNo: data?.contactNo ? data.contactNo.trim() : null
    };

    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', newData);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', newData);
      return;
    }

    if (submitter?.name === 'pdf') {
      reportDownloadHandler('pdf', newData);
      return;
    }

    setApiUrl(data);
    setPage(1);
    handlePostReport(newData);
  };

  //  function for rendering number array values in cells
  const renderArrayAsParagraphs = (arrayValue) => {
    if (Array.isArray(arrayValue) && arrayValue.length > 0) {
      return (
        <div className="text-end">
          {arrayValue.map((item, index) => (
            <span className="d-block" key={index}>
              {maxTwoDigitsAfterDecimal({ number: item })}
            </span>
          ))}
        </div>
      );
    }
    return formatTableNumber(arrayValue);
  };

  // render string arrays as separate lines
  const renderArrayAsLines = (value) => {
    if (Array.isArray(value) && value.length > 0) {
      return (
        <div>
          {value.map((item, index) => (
            <span className="d-block" key={index}>
              {item}
            </span>
          ))}
        </div>
      );
    }
    return value;
  };

  // column helper instance for react table grouping
  const columnHelper = createColumnHelper();

  // grouped columns
  const columnsData = useMemo(
    () => [
      { key: 'bookingNumber', header: () => <span>Booking Number</span> },
      { key: 'userId', header: () => <span>User Id</span> },
      { key: 'userName', header: () => <span>User Name</span> },
      { key: 'email', header: () => <span>Email</span> },
      { key: 'contactNo', header: () => <span>Contact No</span> },
      { key: 'noOfGuest', header: () => <span>No Of Guest</span> },
      { key: 'hotelName', header: () => <span>Hotel Name</span> },
      { key: 'formattedBookingDate', header: () => <span>Booking Date</span> },
      { key: 'formattedCheckInDate', header: () => <span>Check In Date</span> },
      {
        key: 'formattedCheckOutDate',
        header: () => <span>Check Out Date</span>
      },
      { key: 'nights', header: () => <span>Nights</span> },
      { key: 'paxAdults', header: () => <span>Pax-Adults</span> },
      { key: 'paxChild', header: () => <span>Pax-Child</span> },
      { key: 'noOfRoom', header: () => <span>No of Room</span> },
      { key: 'roomNameList', header: () => <span>Room Name</span> },
      { key: 'roomNames', header: () => <span>Room Names</span> },
      { key: 'rackRate', header: () => <span>Rack Rate</span> },
      { key: 'hotelDiscount', header: () => <span>Hotel Discount</span> },
      { key: 'barRate', header: () => <span>Bar Rate</span> },
      { key: 'totalBar', header: () => <span>Total Bar</span> },
      {
        key: 'commissionPercentage',
        header: () => <span>Commission Percentage</span>
      },
      { key: 'commissionAmount', header: () => <span>Commission Amount</span> },
      { key: 'markupPercentage', header: () => <span>Markup Percentage</span> },
      { key: 'markupAmount', header: () => <span>Markup Amount</span> },
      {
        key: 'totalAfterMarkup',
        header: () => <span>Total After Markup</span>
      },
      {
        key: 'ftDiscountPercentage',
        header: () => <span>Ft Discount Percentage</span>
      },
      {
        key: 'ftDiscountAmount',
        header: () => <span>Ft Discount Amount</span>
      },
      {
        key: 'totalAfterFtDiscount',
        header: () => <span>Total After Ft Discount</span>
      },
      {
        key: 'convenienceFeePercentage',
        header: () => <span>Convenience Fee Percentage</span>
      },
      {
        key: 'convenienceFeeAmount',
        header: () => <span>Convenience Fee Amount</span>
      },
      { key: 'totalReceivable', header: () => <span>Total Receivable</span> },
      { key: 'totalPaidAmount', header: () => <span>Total Paid Amount</span> },
      { key: 'totalDueAmount', header: () => <span>Total Due Amount</span> },
      { key: 'supplierPenalty', header: () => <span>Supplier Penalty</span> },
      { key: 'firstTripPenalty', header: () => <span>US-Bangla Airlines Penalty</span> },
      { key: 'refundAmount', header: () => <span>Refund Amount</span> },
      {
        key: 'totalRefundedAmount',
        header: () => <span>Total Refunded Amount</span>
      },
      {
        key: 'totalReceivedAmount',
        header: () => <span>Total Received Amount</span>
      },
      { key: 'supplierPayable', header: () => <span>Supplier Payable</span> },
      { key: 'pgwName', header: () => <span>Pgw Name</span> },
      {
        key: 'pgwChargePercentage',
        header: () => <span>Pgw Charge Percentage</span>
      },
      { key: 'pgwChargeAmount', header: () => <span>Pgw Charge Amount</span> },
      { key: 'profit', header: () => <span>Profit</span> },
      {
        key: 'supplierReference',
        header: () => <span>Supplier Reference</span>
      }
    ],
    [columnHelper]
  );

  const handlePostReport = (data) => {
    let newData = {
      ...data,
      ...(data.email == '' ? { email: null } : {})
    };
    setFilters(newData);
    postBookingReport({ ...newData, page: 1, size: size });
  };

  useEffect(() => {
    if (page && size && allData) {
      postBookingReport({ ...filters, page: page, size: size });
    }
  }, [page, size]);

  const { columnData } = useTableColumn({ columnsData });

  const downloadOption = ['excel'];

  return (
    <Fragment>
      <PageTitle activeMenu={'Booking-Report'} motherMenu="Booking-Reports" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header">
              <h4 className="card-title">Booking Report Filter</h4>
            </div>
            <div className="card-body">
              <ReportFilter
                searchFields={searchFields}
                schema={schema}
                onSubmit={onSubmit}
                reportDownloadHandler={reportDownloadHandler}
                apiUrl={apiUrl}
                setApiUrl={setApiUrl}
                postReport={handlePostReport}
                downloadOption={downloadOption}
                control={control}
                handleSubmit={handleSubmit}
                onFormReset={onFormReset}
              />
            </div>
            {/* new filter end  */}
            {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />}
            {allData?.data && apiUrl && (
              <CustomTable
                serverPagination
                isLoading={allDataLoading}
                columns={columnData}
                data={allData?.data?.content || []}
                title="Booking Report List"
                isNoSticky={true}
              />
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};
export default BookingReport;

