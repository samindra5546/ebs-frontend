import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import AdvanceFilterIcon from '../../../components/Common/AdvanceFilter/AdvanceFilterIcon';
import TableSearchBar from '../../../components/Common/TableComponents/TableSearchBar';
import PaymentAdvanceFilter from '../../../components/General/Payment/PaymentAdvanceFilter';
import PaymentEmailModal from '../../../components/General/Payment/PaymentEmailModal';
import PaymentReceivedAllTable from '../../../components/General/Payment/PaymentReceivedAllTable';
import PageTitle from '../../../components/SharedLayouts/PageTitle';
import { downloadExcelCsvFile } from '../../../helpers/downloadExelCsvFile';

// import { FaFileCsv } from 'react-icons/fa6';

const PaymentReceivedAll = () => {
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  const [queryFilters, setQueryFilters] = useState('');
  const [show, setShow] = useState(false);
  const [paymentModalShow, setPaymentModalShow] = useState(false);
  const [bookingRequestId, setBookingRequestId] = useState('');

  const handleShow = () => {
    setShow(true);
  };
  const handleClose = () => {
    setShow(false);
  };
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
      name: 'FromDate',
      controller: DatePickerController
    },
    {
      label: 'To Date',
      name: 'ToDate',
      controller: DatePickerController
    },
    {
      label: 'Payment Date Selection',
      name: 'PaymentDateSelection',
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentDateOptionData,
        isClearable: true
      }
    },
    {
      label: 'Service',
      name: 'ServiceId',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceData,
        isClearable: true
      }
    },
    {
      label: 'Payment Mode',
      name: 'PaymentMethodId',
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentMethodData,
        isClearable: true
      }
    },
    {
      label: 'Payment Receive By',
      name: 'CreateBy',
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
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, donwloadPayload) => {
    downloadExcelCsvFile({
      payload: {
        ...donwloadPayload,
        BookingOrRequestID: searchParam,
        type: downloadType
      },
      apiEndoint: '/api/Report/GetPaymentReceiveDetailsReportNExport',
      fileName: 'Payment_received_all_reports',
      type: downloadType
    });
  };

  return (
    <>
      <PageTitle activeMenu="Payment Received All" motherMenu="Payment" />
      <div className="card">
        <div className="card-header flex-wrap">
          <h4 className="card-title">Payment Received All</h4>
          <div className="d-flex gap-2 align-items-center ">
            <TableSearchBar placeholderText={'Enter booking/Request id'} />
            <AdvanceFilterIcon
              show={show}
              handleShow={handleShow}
              handleClose={handleClose}
            />
          </div>
        </div>
        <PaymentAdvanceFilter
          show={show}
          searchFields={searchFields}
          setQueryFilters={setQueryFilters}
          reportDonwloadhandler={reportDonwloadhandler}
        />
        <div className="card-body table-container">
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
      </div>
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
