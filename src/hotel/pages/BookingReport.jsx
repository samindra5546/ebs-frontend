import moment from 'moment';
import { Fragment, useEffect, useMemo, useState } from 'react';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';
// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import * as yup from 'yup';
import {
  usePostFileMutation,
  usePostMutation
} from '../../shared/api/Mutations';
import { CustomTable } from '../../shared/components/table/CustomTable';
import { CustomDatePicker } from '../../shared/hook-form-components';
import useTableColumn from '../../shared/hooks/useTableColumn';
import useUrlPagination from '../../shared/hooks/useUrlPagination';
import ReportFilter from './ReportFilter';
import { createColumnHelper } from '@tanstack/react-table';

const BookingReport = () => {
  // Hooks
  const { setPage } = useUrlPagination();

  // States
  const [apiUrl, setApiUrl] = useState('');
  const [filters, setFilters] = useState([]);
  const { page, size, setPagination } = useUrlPagination();

  // Mutations
  const { mutate: cpCreateMutate } = usePostFileMutation('/report/booking', {});

  //download exel/CSV file handler
  const reportDownloadHandler = (downloadType, searchQuery) => {
    cpCreateMutate({
      ...searchQuery,
      ...(searchQuery.email == '' ? { email: null } : {}),
      reportFormat: downloadType.toUpperCase()
    });
  };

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
      }
    },
    {
      name: 'bookingDateTo',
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
        dateOnly: true,
        hideLabel: true
      }
    },
    {
      name: 'checkOutDate',
      controller: CustomDatePicker,
      required: false,
      inputProps: {
        dateOnly: true,
        hideLabel: true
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
    checkInDate: yup
      .string()
      .optional()
      .test(
        'maxCheckOutDate',
        'Check-in date must be less than check-out date',
        (value, schema) =>
          !!value && !!schema?.parent?.checkOutDate
            ? moment(value).isBefore(moment(schema?.parent?.checkOutDate))
            : true
      ),
    checkOutDate: yup
      .string()
      .optional()
      .test(
        'minCheckInDate',
        'Check-out date must be greater than check-in date',
        (value, schema) =>
          !!value && !!schema?.parent?.checkInDate
            ? moment(value).isAfter(moment(schema?.parent?.checkInDate))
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

  // column helper instance for react table grouping
  const columnHelper = createColumnHelper();

  // grouped columns
  const columnsData = useMemo(
    () => [
      { key: 'bookingNumber', header: () => <span>Booking</span> },
      columnHelper.group({
        header: 'Hotel Information',
        columns: [
          columnHelper.accessor('hotelName', {
            header: 'Hotel Name'
          }),
          columnHelper.accessor('hotelLocation', {
            header: 'Hotel Location'
          }),
          columnHelper.accessor('hotelCountry', {
            header: 'Hotel Country'
          })
        ]
      }),
      columnHelper.group({
        header: 'Customer Information',
        columns: [
          columnHelper.accessor('userName', {
            header: 'User Name (Customer Name)'
          }),
          columnHelper.accessor('email', {
            header: 'Email'
          }),
          columnHelper.accessor('contactNumber', {
            header: 'Contact No.'
          })
        ]
      }),
      columnHelper.group({
        header: 'Booking Information',
        columns: [
          columnHelper.accessor('formattedBookingDate', {
            header: 'Booking Date'
          }),
          columnHelper.accessor('formattedCheckInDate', {
            header: 'Check In Date'
          }),
          columnHelper.accessor('formattedCheckOutDate', {
            header: 'Check Out Date'
          }),
          columnHelper.accessor('noOfRoomList', {
            header: 'No of Rooms',
            cell: (props) => {
              const roomList = props.getValue();
              if (Array.isArray(roomList) && roomList.length > 0) {
                return (
                  <div>
                    {/* return sum of roomList */}
                    {roomList.reduce((acc, item) => {
                      return acc + item;
                    }, 0)}
                  </div>
                );
              } else {
                return roomList;
              }
            }
          }),
          columnHelper.accessor('roomNameList', {
            header: 'Room Name (Room Type)',
            cell: (props) => {
              const roomList = props.getValue();
              if (Array.isArray(roomList) && roomList.length > 0) {
                return (
                  <div>
                    {roomList.map((item, index) => (
                      <p key={index}>{item}</p>
                    ))}
                  </div>
                );
              } else {
                return roomList;
              }
            }
          }),
          columnHelper.accessor('ratePlanNameList', {
            header: 'Rate Plan Name',
            cell: (props) => {
              const ratePlanList = props.getValue();
              if (Array.isArray(ratePlanList) && ratePlanList.length > 0) {
                return (
                  <div>
                    {ratePlanList.map((item, index) => (
                      <p key={index}>{item}</p>
                    ))}
                  </div>
                );
              } else {
                return ratePlanList;
              }
            }
          }),
          columnHelper.accessor('nights', {
            header: 'Nights'
          }),
          columnHelper.accessor('paxAdults', {
            header: 'Adult'
          }),
          columnHelper.accessor('paxChild', {
            header: 'Child'
          })
        ]
      }),
      columnHelper.group({
        header: 'Selling Price Information',
        columns: [
          columnHelper.accessor('baseRackRateList', {
            header: 'Base Rack Rate',
            cell: (props) => {
              const baseRackRateList = props.getValue();
              if (
                Array.isArray(baseRackRateList) &&
                baseRackRateList.length > 0
              ) {
                return (
                  <div>
                    {baseRackRateList.map((item, index) => (
                      <p key={index}>{item}</p>
                    ))}
                  </div>
                );
              } else {
                return baseRackRateList;
              }
            }
          }),
          columnHelper.accessor('hotelOffer', {
            header: 'Hotel Offer'
          }),
          columnHelper.accessor('markupPercentageList', {
            header: 'Markup %',
            cell: (props) => {
              const markupPercentageList = props.getValue();
              if (
                Array.isArray(markupPercentageList) &&
                markupPercentageList.length > 0
              ) {
                return (
                  <div>
                    {markupPercentageList.map((item, index) => (
                      <p key={index}>{item}</p>
                    ))}
                  </div>
                );
              } else {
                return markupPercentageList;
              }
            }
          }),
          columnHelper.accessor('markupAmountList', {
            header: 'Markup Amount',
            cell: (props) => {
              const markupAmountList = props.getValue();
              if (
                Array.isArray(markupAmountList) &&
                markupAmountList.length > 0
              ) {
                return (
                  <div>
                    {markupAmountList.map((item, index) => (
                      <p key={index}>{item}</p>
                    ))}
                  </div>
                );
              } else {
                return markupAmountList;
              }
            }
          }),
          columnHelper.accessor('totalMarkupAmount', {
            header: 'Total Markup Amount'
          }),
          columnHelper.accessor('baseBarRateList', {
            header: 'Base Bar Rate After Markup',
            cell: (props) => {
              const baseBarRateList = props.getValue();
              if (
                Array.isArray(baseBarRateList) &&
                baseBarRateList.length > 0
              ) {
                return (
                  <div>
                    {baseBarRateList.map((item, index) => (
                      <p key={index}>{item}</p>
                    ))}
                  </div>
                );
              } else {
                return baseBarRateList;
              }
            }
          }),
          columnHelper.accessor('totalBaseBarAfterMarkup', {
            header: 'Total Base Bar After Markup'
          }),
          columnHelper.accessor('taxAndFeesList', {
            header: 'Tax & Fees After Markup',
            cell: (props) => {
              const taxAndFeesList = props.getValue();
              if (Array.isArray(taxAndFeesList) && taxAndFeesList.length > 0) {
                return (
                  <div>
                    {taxAndFeesList.map((item, index) => (
                      <p key={index}>{item}</p>
                    ))}
                  </div>
                );
              } else {
                return taxAndFeesList;
              }
            }
          }),
          columnHelper.accessor('totalTaxAndFees', {
            header: 'Total Tax & Fees After Markup'
          }),
          columnHelper.accessor('totalBarAf', {
            header: 'Total Bar After Markup'
          }),
          columnHelper.accessor('subTotal', {
            header: 'Sub Total'
          }),
          columnHelper.accessor('couponCode', {
            header: 'Coupon Code'
          }),
          columnHelper.accessor('couponPercentage', {
            header: 'Coupon %'
          }),
          columnHelper.accessor('maxCouponAmount', {
            header: 'Max Coupon Amount'
          }),
          columnHelper.accessor('couponAmount', {
            header: 'Coupon Amount'
          }),
          columnHelper.accessor('appliedCouponAmount', {
            header: 'Applied Coupon Amount'
          }),
          columnHelper.accessor('convenienceFeePercentage', {
            header: 'Convenience Fee %'
          }),
          columnHelper.accessor('convenienceFeeAmount', {
            header: 'Convenience Fee Amount'
          }),
          columnHelper.accessor('emiBankChargeAmount', {
            header: 'EMI Charge'
          }),
          columnHelper.accessor('totalSalesPrice', {
            header: 'Total Sales Price'
          })
        ]
      }),
      columnHelper.group({
        header: 'Hotel Purchase Price Information',
        columns: [
          columnHelper.accessor('baseBarRateList', {
            header: 'Bar Rate',
            cell: (props) => {
              const baseBarRateList = props.getValue();
              if (
                Array.isArray(baseBarRateList) &&
                baseBarRateList.length > 0
              ) {
                return (
                  <div>
                    {baseBarRateList.map((item, index) => (
                      <p key={index}>{item}</p>
                    ))}
                  </div>
                );
              } else {
                return baseBarRateList;
              }
            }
          }),
          columnHelper.accessor('totalBar', {
            header: 'Total Bar'
          }),
          columnHelper.accessor('supplierCommissionPercentage', {
            header: 'Supplier Commission %'
          }),
          columnHelper.accessor('supplierCommissionAmount', {
            header: 'Supplier Commission Amount'
          }),
          columnHelper.accessor('purchaseAmount', {
            header: 'Hotel Purchase Price'
          })
        ]
      }),
      columnHelper.group({
        header: 'Additional Purchase Price Information',
        columns: [
          columnHelper.accessor('gatewayCharge', {
            header: 'Gateway Charge'
          }),
          columnHelper.accessor('emiChargePercentage', {
            header: 'EMI Charge'
          }),
          columnHelper.accessor('totalPurchasePrice', {
            header: 'Total Purchase Price'
          })
        ]
      }),
      columnHelper.group({
        header: 'Profit/Loss',
        columns: [
          columnHelper.accessor('netProfitOrLoss', {
            header: 'Net Profit/Loss'
          })
        ]
      }),
      columnHelper.group({
        header: 'Received Details',
        columns: [
          columnHelper.accessor('transactionId', {
            header: 'Transaction ID'
          }),
          columnHelper.accessor('formattedTransactionDate', {
            header: 'Transaction Date'
          }),
          columnHelper.accessor('gateway', {
            header: 'Gateway'
          }),
          columnHelper.accessor('cardOrMobileNo', {
            header: 'Card/Mobile No'
          }),
          columnHelper.accessor('transactionAmount', {
            header: 'Transaction Amount'
          })
        ]
      })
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
                defaultValues={defaultValues}
                onSubmit={onSubmit}
                reportDownloadHandler={reportDownloadHandler}
                apiUrl={apiUrl}
                setApiUrl={setApiUrl}
                postReport={handlePostReport}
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

