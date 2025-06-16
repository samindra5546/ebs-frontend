import moment from 'moment';
import { Fragment, useEffect, useMemo, useState, useCallback } from 'react';
import CustomLoading from '../../../shared/components/CustomLoading';
import PageTitle from '../../../shared/components/Pagetitle';
// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostFileMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  CustomDatePicker,
  CustomSelect
} from '../../../shared/hook-form-components';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { createColumnHelper } from '@tanstack/react-table';
import { maxTwoDigitsAfterDecimal } from '../../../tour/tour-utils/helperUtils';
import useHookForm from '../../../shared/hooks/useHookForm';
import ReportFilter from '../../../hotel/pages/ReportFilter';
import { removeEmptyValues } from '../../../hotel/utils';

const VisaSalesReport = () => {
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
    dateType: yup
      .string()
      .when(['bookingNumber', 'hotelName', 'email', 'contactNo'], {
        is: (bookingNumber, hotelName, email, contactNo) => {
          const hasHotelName = Boolean(hotelName?.trim());
          const hasOtherCriteria = Boolean(
            bookingNumber?.trim() || email?.trim() || contactNo?.trim()
          );

          return (
            (hasHotelName && !hasOtherCriteria) ||
            (!hasHotelName && !hasOtherCriteria)
          );
        },
        then: (schema) => schema.required('Date Type is required'),
        otherwise: (schema) => schema.optional()
      }),
    fromDate: yup
      .string()
      .when('dateType', {
        is: (dateType) => Boolean(dateType),
        then: (schema) => schema.required('From Date is required'),
        otherwise: (schema) => schema.optional()
      })
      .test(
        'minToday',
        'From date cannot be greater than today',
        (value, context) => {
          if (value && context.parent.dateType === '1') {
            return moment(value).isSameOrBefore(moment(), 'day');
          }
          return true;
        }
      ),
    toDate: yup
      .string()
      .when('dateType', {
        is: (dateType) => Boolean(dateType),
        then: (schema) => schema.required('To Date is required'),
        otherwise: (schema) => schema.optional()
      })
      .test(
        'minFromDate',
        'To date cannot be less than from date',
        function (value) {
          const fromDate = this.parent.fromDate;
          return !!value && !!fromDate
            ? moment(value).isSameOrAfter(moment(fromDate))
            : true;
        }
      ),
    email: yup.string().trim().optional(),
    bookingNumber: yup.string().trim().optional(),
    hotelName: yup.string().trim().optional(),
    contactNo: yup.string().trim().optional()
  });

  const { control, handleSubmit, reset, watch, setValue, trigger } =
    useHookForm({
      defaultValues,
      schema,
      mode: 'onChange'
    });

  const watchDateType = watch('dateType');

  // handle date type change and reset date fields
  const handleDateTypeChange = (event, onChange) => {
    const prevDateTypeValue = watchDateType;
    const newDateTypeValue = event.target.value;

    onChange(event);

    if (
      !newDateTypeValue ||
      !prevDateTypeValue ||
      newDateTypeValue === '1' ||
      prevDateTypeValue === '1'
    ) {
      setValue('fromDate', '');
      setValue('toDate', '');
    }
  };

  // handle form reset
  const onFormReset = useCallback(() => {
    reset(defaultValues);
    setApiUrl('');
  }, [reset]);

  const searchFields = [
    {
      name: 'dateType',
      controller: CustomSelect,
      required: true,
      inputProps: {
        options: dateTypeList,
        hideLabel: true,
        placeholder: 'Select Date Type',
        isRequired: true,
        isClearable: true,
        handleChange: handleDateTypeChange
      }
    },
    {
      name: 'fromDate',
      required: true,
      controller: CustomDatePicker,
      inputProps: {
        max: watchDateType === '1' ? new Date() : null,
        dateOnly: true,
        hideLabel: true,
        disabled: !watchDateType,
        handleChange: (date, onChange) => {
          onChange(date);
          setTimeout(() => trigger('toDate'), 0);
        }
      }
    },
    {
      name: 'toDate',
      required: true,
      controller: CustomDatePicker,
      inputProps: {
        max: watchDateType === '1' ? new Date() : null,
        dateOnly: true,
        hideLabel: true,
        disabled: !watchDateType
      }
    },
    // {
    //   name: 'bookingNumber'
    // },
    {
      name: 'hotelName'
    }
    // {
    //   name: 'email'
    // },
    // {
    //   name: 'contactNo'
    // }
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

    // remove empty values from the newData object
    const filteredData = removeEmptyValues(newData);

    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', filteredData);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', filteredData);
      return;
    }

    if (submitter?.name === 'pdf') {
      reportDownloadHandler('pdf', filteredData);
      return;
    }

    setApiUrl(data);
    setPage(1);
    handlePostReport(filteredData);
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
      { key: 'bookingNumber', header: () => <span>Booking ID</span> },
      columnHelper.group({
        header: 'Customer Information',
        columns: [
          columnHelper.accessor('hotelName', {
            header: 'Customer ID'
          }),
          columnHelper.accessor('destinationName', {
            header: 'Customer Name'
          }),
          columnHelper.accessor('destinationName', {
            header: 'Phone Number'
          }),
          columnHelper.accessor('destinationName', {
            header: 'Email'
          })
        ]
      }),
      columnHelper.group({
        header: 'Traveller information',
        columns: [
          columnHelper.accessor('userName', {
            header: 'Traveler Name'
          }),
          columnHelper.accessor('email', {
            header: 'Traveler DoB'
          }),
          columnHelper.accessor('contactNumber', {
            header: 'Passport Number'
          })
        ]
      }),
      columnHelper.group({
        header: 'Travel Information',
        columns: [
          columnHelper.accessor('formattedBookingDate', {
            header: 'Visa Country'
          }),
          columnHelper.accessor('formattedCheckInDate', {
            header: 'Estimated Journey Date'
          }),
          columnHelper.accessor('formattedCheckOutDate', {
            header: 'Check Out Date'
          }),
          columnHelper.accessor('nights', {
            header: 'Number of Travellers',
            cell: (props) => (
              <span className="d-block text-end">{props.getValue()}</span>
            )
          })
        ]
      }),
      columnHelper.group({
        header: 'Selling Price Information',
        columns: [
          columnHelper.accessor('totalTaxAndFees', {
            header: 'Gross Sales Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('totalBarAfterMarkup', {
            header: 'Discount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('subTotal', {
            header: 'Convenience Fee',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('subTotal', {
            header: 'EMI Fee',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('subTotal', {
            header: 'Net Sales Amount',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Purchase Information',
        columns: [
          columnHelper.accessor('formattedBookingDate', {
            header: 'Supplier Name'
          }),
          columnHelper.accessor('supplierCommissionPercentage', {
            header: 'Purchase Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('supplierCommissionPercentage', {
            header: 'Gateway Fee',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('supplierCommissionPercentage', {
            header: 'EMI Fee',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('supplierCommissionPercentage', {
            header: 'Gross Purchase Amount',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Gross Profit/Loss',
        columns: [
          columnHelper.accessor('netProfitOrLoss', {
            header: 'Net Profit/Loss',
            cell: (props) => formatTableNumber(props.getValue())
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
            header: 'Transaction Amount',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      })
    ],
    [columnHelper]
  );

  const handlePostReport = (data) => {
    // No need to handle email separately as it's already handled in onSubmit
    const filteredData = removeEmptyValues(data);
    postBookingReport({ ...filteredData, page: 1, size: size });
  };

  useEffect(() => {
    if (page && size && allData) {
      // Also filter out empty values when paginating
      const filteredFilters = removeEmptyValues(filters);
      postBookingReport({ ...filteredFilters, page: page, size: size });
    }
  }, [page, size]);

  const { columnData } = useTableColumn({ columnsData });

  const downloadOption = ['excel'];

  return (
    <Fragment>
      <PageTitle activeMenu={'Visa-Sales-Report'} motherMenu="Visa-Reports" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header">
              <h4 className="card-title">Visa Sales Report Filter</h4>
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
export default VisaSalesReport;

