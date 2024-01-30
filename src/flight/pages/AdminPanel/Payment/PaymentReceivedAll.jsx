import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useState } from 'react';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import TableSearchBar from '../../../components/Common/TableComponents/TableSearchBar';
import PaymentAdvanceFilter from '../../../components/General/Payment/PaymentAdvanceFilter';
import PaymentEmailModal from '../../../components/General/Payment/PaymentEmailModal';
import PaymentReceivedAllTable from '../../../components/General/Payment/PaymentReceivedAllTable';
import PageTitle from '../../../components/SharedLayouts/PageTitle';
import { downloadExcelCsvFile } from '../../../helpers/downloadExelCsvFile';

const PaymentReceivedAll = () => {
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  const [queryFilters, setQueryFilters] = useState('');
  const [paymentModalShow, setPaymentModalShow] = useState(false);
  const [bookingRequestId, setBookingRequestId] = useState('');

  const paymentModalCloseHandler = () => setPaymentModalShow(false);
  const paymentModalShowHandler = () => setPaymentModalShow(true);

  //.........getting payment Date Option Data.........//
  const { data: { data: paymentDateOptionData = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetPaymentDateSelection'
  ]);

  //.........getting payment Received service Data.........//
  const { data: { data: serviceData = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForService'
  ]);

  //.........getting payment Method Data.........//
  const { data: { data: paymentMethodData = [] } = {} } = useQuery([
    '/api/PaymentMethod/DropdownForPaymentMethods'
  ]);

  //.........getting users Data.........//
  const { data: { data: usersData = [] } = {} } = useQuery([
    '/api/CommonDropdown/GetUserList'
  ]);

  const searchFields = [
    {
      label: 'From Date',
      name: 'fromDate',
      required: true,
      controller: DatePickerController
    },
    {
      label: 'To Date',
      name: 'toDate',
      required: true,
      controller: DatePickerController
    },
    {
      label: 'Payment Date Time Selection',
      name: 'paymentDateSelection',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentDateOptionData,
        isClearable: false,
        defaultValue: 2
      }
    },
    {
      label: 'Service',
      name: 'serviceId',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceData,
        isClearable: true
      }
    },
    {
      label: 'Payment Mode',
      name: 'paymentMethodId',
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentMethodData,
        isClearable: true
      }
    },
    {
      label: 'Payment Receive By',
      name: 'createBy',
      controller: ReactSelectInputController,
      inputProps: {
        options: usersData,
        isClearable: true
      }
    }
  ];

  const {
    data: { data: paymentReceivedAllData = {} } = {},
    isLoading: paymentReceivedAllLoading,
    refetch: refetchPaymentReceivedAll
  } = useQuery(
    [
      `/api/PaymentReceive/GetPaymentDetails?BookingOrRequestID=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`
    ],
    {
      enabled: !!queryFilters,
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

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
      payload: {
        ...finalObject,
        BookingOrRequestID: searchParam,
        type: downloadType
      },
      apiEndoint: '/api/Report/GetPaymentReceiveDetailsReportNExport',
      fileName: 'PaymentReceivedAllReport',
      type: downloadType
    });
  };

  return (
    <>
      <PageTitle activeMenu="Payment Received All" motherMenu="Payment" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header flex-wrap">
              <h4 className="card-title">Payment Received All</h4>
              <div className="d-flex gap-2 align-items-center ">
                <TableSearchBar placeholderText={'Enter booking/Request id'} />
              </div>
            </div>
            <div className="card-body">
              <PaymentAdvanceFilter
                searchFields={searchFields}
                setQueryFilters={setQueryFilters}
                reportDonwloadhandler={reportDonwloadhandler}
              />
            </div>
            {paymentReceivedAllData?.data?.length && queryFilters && (
              <div className="card-body">
                <PaymentReceivedAllTable
                  data={paymentReceivedAllData}
                  dataLoading={paymentReceivedAllLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetchPaymentReceivedAll}
                  modalShowHandler={paymentModalShowHandler}
                  setId={setBookingRequestId}
                />
              </div>
            )}

            {/* <div className="card-body table-container"> */}

            {/* </div> */}
          </div>
        </div>
      </div>

      {/* Modal  */}
      {!!bookingRequestId && paymentModalShow && (
        <PaymentEmailModal
          open={paymentModalShow}
          handleClose={paymentModalCloseHandler}
          id={bookingRequestId}
        />
      )}
    </>
  );
};

export default PaymentReceivedAll;
