import moment from 'moment';
<<<<<<< Updated upstream
import { Fragment, useState, useEffect } from 'react';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';
// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
=======
import { Fragment, useEffect, useMemo, useState } from 'react';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';
// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import * as yup from 'yup';
>>>>>>> Stashed changes
import {
  usePostFileMutation,
  usePostMutation
} from '../../shared/api/Mutations';
import { CustomTable } from '../../shared/components/table/CustomTable';
<<<<<<< Updated upstream
import useTableColumn from '../../shared/hooks/useTableColumn';
import ReportFilter from './ReportFilter';
import useUrlPagination from '../../shared/hooks/useUrlPagination';
const BookingReport = () => {
=======
import { CustomDatePicker } from '../../shared/hook-form-components';
import useTableColumn from '../../shared/hooks/useTableColumn';
import useUrlPagination from '../../shared/hooks/useUrlPagination';
import ReportFilter from './ReportFilter';

const BookingReport = () => {
  // Hooks
  const { setPage } = useUrlPagination();

  // States
>>>>>>> Stashed changes
  const [apiUrl, setApiUrl] = useState('');
  const [filters, setFilters] = useState([]);
  const { page, size, setPagination } = useUrlPagination();

<<<<<<< Updated upstream
  const { mutate: cpCreateMutate } = usePostFileMutation(
    '/report/booking',
    {}
  );

  //download exel/CSV file handler
  const reportDownloadHandler = (downloadType, searchQuery) => {
    cpCreateMutate({...searchQuery,  ...searchQuery.email == "" ? {email:null}:{}, "reportFormat":downloadType.toUpperCase()});
=======
  // Mutations
  const { mutate: cpCreateMutate } = usePostFileMutation('/report/booking', {});

  //download exel/CSV file handler
  const reportDownloadHandler = (downloadType, searchQuery) => {
    cpCreateMutate({
      ...searchQuery,
      ...(searchQuery.email == '' ? { email: null } : {}),
      reportFormat: downloadType.toUpperCase()
    });
>>>>>>> Stashed changes
  };

  const {
    mutate: postBookingReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`/report/booking/view`, {
    onSuccess: (res) => {
<<<<<<< Updated upstream
      setPagination({ pageNumber:res?.data?.number , pageSize:res?.data?.size, totalElements:res?.data?.totalElements});
    },
     isDisableToaster:(page!=1)
  });

  const searchFields = [
    {
      name: 'bookingDateFrom',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date(),
        dateOnly:true,
=======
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
    bookingDateFrom: moment().format('YYYY-MM-DD'),
    bookingDateTo: moment().format('YYYY-MM-DD')
  };

  const searchFields = [
    {
      name: 'bookingDateFrom',
      controller: CustomDatePicker,
      required: true,
      inputProps: {
        max: new Date(),
        dateOnly: true,
        hideLabel: true
>>>>>>> Stashed changes
      }
    },
    {
      name: 'bookingDateTo',
<<<<<<< Updated upstream
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999),
        dateOnly:true,
      }
    },  
    {
      name: 'checkInDate',
      controller: DatePickerController,
      required: false,
      inputProps: {
        max: new Date(),
        dateOnly:true
=======
      controller: CustomDatePicker,
      required: true,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999),
        dateOnly: true,
        hideLabel: true
      }
    },
    {
      name: 'checkInDate',
      controller: CustomDatePicker,
      required: false,
      inputProps: {
        max: new Date(),
        dateOnly: true,
        hideLabel: true
>>>>>>> Stashed changes
      }
    },
    {
      name: 'checkOutDate',
<<<<<<< Updated upstream
      controller: DatePickerController,
      required: false,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999),
        dateOnly:true
=======
      controller: CustomDatePicker,
      required: false,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999),
        dateOnly: true,
        hideLabel: true
>>>>>>> Stashed changes
      }
    },
    {
      name: 'bookingNumber'
    },
    {
      name: 'userId'
    },
    {
      name: 'userName'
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
<<<<<<< Updated upstream

  ];

  const columnsData = [
    { key: 'bookingNumber', header: () => <span>Booking Number</span> }, 
    { key: 'userId', header: () => <span>User Id</span> }, 
    { key: 'userName', header: () => <span>User Name</span> }, 
    { key: 'email', header: () => <span>Email</span> }, 
    { key: 'contactNo', header: () => <span>Contact No</span> }, 
    { key: 'noOfGuest', header: () => <span>No Of Guest</span> }, 
    { key: 'hotelName', header: () => <span>Hotel Name</span> }, 
    { key: 'formattedBookingDate', header: () => <span>Booking Date</span> }, 
    { key: 'formattedCheckInDate', header: () => <span>Check In Date</span> }, 
    { key: 'formattedCheckOutDate', header: () => <span>Check Out Date</span> }, 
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
    { key: 'commissionPercentage', header: () => <span>Commission Percentage</span> }, 
    { key: 'commissionAmount', header: () => <span>Commission Amount</span> }, 
    { key: 'markupPercentage', header: () => <span>Markup Percentage</span> }, 
    { key: 'markupAmount', header: () => <span>Markup Amount</span> }, 
    { key: 'totalAfterMarkup', header: () => <span>Total After Markup</span> }, 
    { key: 'ftDiscountPercentage', header: () => <span>Ft Discount Percentage</span> }, 
    { key: 'ftDiscountAmount', header: () => <span>Ft Discount Amount</span> }, 
    { key: 'totalAfterFtDiscount', header: () => <span>Total After Ft Discount</span> }, 
    { key: 'convenienceFeePercentage', header: () => <span>Convenience Fee Percentage</span> }, 
    { key: 'convenienceFeeAmount', header: () => <span>Convenience Fee Amount</span> }, 
    { key: 'totalReceivable', header: () => <span>Total Receivable</span> }, 
    { key: 'totalPaidAmount', header: () => <span>Total Paid Amount</span> }, 
    { key: 'totalDueAmount', header: () => <span>Total Due Amount</span> }, 
    { key: 'supplierPenalty', header: () => <span>Supplier Penalty</span> }, 
    { key: 'firstTripPenalty', header: () => <span>FirstTrip Penalty</span> }, 
    { key: 'refundAmount', header: () => <span>Refund Amount</span> }, 
    { key: 'totalRefundedAmount', header: () => <span>Total Refunded Amount</span> }, 
    { key: 'totalReceivedAmount', header: () => <span>Total Received Amount</span> }, 
    { key: 'supplierPayable', header: () => <span>Supplier Payable</span> }, 
    { key: 'pgwName', header: () => <span>Pgw Name</span> }, 
    { key: 'pgwChargePercentage', header: () => <span>Pgw Charge Percentage</span> }, 
    { key: 'pgwChargeAmount', header: () => <span>Pgw Charge Amount</span> }, 
    { key: 'profit', header: () => <span>Profit</span> }, 
    { key: 'supplierReference', header: () => <span>Supplier Reference</span> }
  ];

  useEffect(() => {
    if(page && size && allData){ 
      postBookingReport({...filters, "page":page,"size":size})
     }
  }, [page, size]);



  const { columnData } = useTableColumn({ columnsData });

  const downloadOption=["pdf","excel"]
=======
  ];

  const schema = yup.object({
    bookingDateFrom: yup
      .string()
      .required('Booking Date From is required')
      .test('minToday', 'From date cannot be greater than today', (value) =>
        value ? moment(value).isSameOrBefore(moment(), 'day') : true
      ),
    bookingDateTo: yup
      .string()
      .required('Booking Date To is required')
      .test(
        'minBookingFromDate',
        'To date cannot be less than from date',
        (value, schema) =>
          !!value && !!schema?.parent?.bookingDateFrom
            ? moment(value).isSameOrAfter(
                moment(schema?.parent?.bookingDateFrom)
              )
            : true
      ),
    email: yup.string().trim().optional()
  });

  const onSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;

    let newData = {
      ...data,
      bookingDateFrom: moment(data?.bookingDateFrom).format('YYYY-MM-DD'),
      bookingDateTo: moment(data?.bookingDateTo).format('YYYY-MM-DD'),
      checkInDate: data?.checkInDate
        ? moment(data.checkInDate).format('YYYY-MM-DD')
        : '',
      checkOutDate: data?.checkOutDate
        ? moment(data?.checkOutDate).format('YYYY-MM-DD')
        : '',
      email: data?.email ? data.email.trim() : null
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
      { key: 'firstTripPenalty', header: () => <span>FirstTrip Penalty</span> },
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
    []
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

  const downloadOption = ['pdf', 'excel'];
>>>>>>> Stashed changes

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
<<<<<<< Updated upstream
                reportDownloadHandler={reportDownloadHandler}
                apiUrl={apiUrl}
                setApiUrl={setApiUrl}
                postReport={(data)=> {   
                  let newData={...data, ...data.email == "" ? {email:null}:{},}
                  setFilters(newData); 
                  postBookingReport({...newData, "page":1,"size":size})
                }}
=======
                schema={schema}
                defaultValues={defaultValues}
                onSubmit={onSubmit}
                reportDownloadHandler={reportDownloadHandler}
                apiUrl={apiUrl}
                setApiUrl={setApiUrl}
                postReport={handlePostReport}
>>>>>>> Stashed changes
                downloadOption={downloadOption}
                additionalDefaultValues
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
              />
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};
export default BookingReport;

