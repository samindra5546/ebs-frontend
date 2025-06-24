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
  CustomAdvanceSelect,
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
    'visaReport/sales/download',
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
      reportFormat: downloadType.toUpperCase()
    });
  };

  // report date type list
  const { data: dateTypeList } = useGetQuery(
    ['date-type-list'],
    '/visaReport/dateTypes'
  );

  // country list
  const { data: countryList } = useGetQuery(
    ['country-list'],
    '/visaReport/usedCountryNameDropdown'
  );

  // package list
  const { data: packageList } = useGetQuery(
    ['package-list'],
    '/visaReport/packageNameDropdown'
  );

  const {
    mutate: postBookingReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`/visaReport/sales/view`, {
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
    country: '',
    visaService: ''
  };

  const schema = yup.object({
    dateType: yup.string().required('Date Type is required'),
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
    country: yup.mixed().nullable().optional(),
    visaService: yup.mixed().nullable().optional()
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
    {
      name: 'country',
      controller: CustomAdvanceSelect,
      inputProps: {
        options: countryList,
        hideLabel: true,
        placeholder: 'Select Country',
        isClearable: true
      }
    },
    {
      name: 'visaService',
      controller: CustomAdvanceSelect,
      inputProps: {
        options: packageList,
        hideLabel: true,
        placeholder: 'Select Package',
        isClearable: true
      }
    }
  ];

  const onSubmit = (data, e) => {
    const { visaService, country, ...rest } = data;
    const submitter = e?.nativeEvent?.submitter;

    let newData = {
      ...rest,
      fromDate: data?.fromDate
        ? moment(data?.fromDate).format('YYYY-MM-DD')
        : '',
      toDate: data?.toDate ? moment(data?.toDate).format('YYYY-MM-DD') : '',
      visaPackageId: visaService?.id || '',
      countryId: country?.id || ''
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
      { key: 'bookingId', header: () => <span>Booking ID</span> },
      columnHelper.group({
        header: 'Customer Information',
        columns: [
          columnHelper.accessor('customerName', {
            header: 'Customer Name'
          }),
          columnHelper.accessor('customerPhone', {
            header: 'Phone Number'
          }),
          columnHelper.accessor('customerEmail', {
            header: 'Email'
          })
        ]
      }),
      columnHelper.group({
        header: 'Traveler information',
        columns: [
          columnHelper.accessor('travelerNames', {
            header: 'Traveler Name',
            cell: (props) => renderArrayAsLines(props.getValue())
          }),
          columnHelper.accessor('travelerDOBs', {
            header: 'Traveler DoB',
            cell: (props) => renderArrayAsLines(props.getValue())
          }),
          columnHelper.accessor('travelerPassportNumbers', {
            header: 'Passport Number',
            cell: (props) => renderArrayAsLines(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Travel Information',
        columns: [
          columnHelper.accessor('visaCountry', {
            header: 'Visa Country'
          }),
          columnHelper.accessor('estimatedJourneyDate', {
            header: 'Estimated Journey Date'
          }),
          columnHelper.accessor('noOfTravelers', {
            header: 'Number of Travelers',
            cell: (props) => (
              <span className="d-block text-end">{props.getValue()}</span>
            )
          })
        ]
      }),
      columnHelper.group({
        header: 'Selling Price Information',
        columns: [
          columnHelper.accessor('grossSalesAmount', {
            header: 'Gross Sales Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('discountAmount', {
            header: 'Discount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('convenienceFeeAmount', {
            header: 'Convenience Fee',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('customerEmiFeeAmount', {
            header: 'EMI Fee',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('netSalesAmount', {
            header: 'Net Sales Amount',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Purchase Information',
        columns: [
          columnHelper.accessor('supplierName', {
            header: 'Supplier Name'
          }),
          columnHelper.accessor('purchaseAmount', {
            header: 'Purchase Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('gatewayFeeAmount', {
            header: 'Gateway Fee',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('supplierEmiFeeAmount', {
            header: 'EMI Fee',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('grossPurchaseAmount', {
            header: 'Gross Purchase Amount',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      {
        key: 'grossProfitOrLoss',
        header: () => <span>Gross Profit/Loss</span>,
        cell: (props) => formatTableNumber(props.getValue())
      },
      columnHelper.group({
        header: 'Received Details',
        columns: [
          columnHelper.accessor('paymentReceiveInfos', {
            id: 'transactionId',
            header: 'Transaction ID',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx) => (
                <div key={idx}>{info.transactionId}</div>
              ))
          }),
          columnHelper.accessor('paymentReceiveInfos', {
            id: 'transactionDate',
            header: 'Transaction Date',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx) => (
                <div key={idx}>{info.transactionDate}</div>
              ))
          }),
          columnHelper.accessor('paymentReceiveInfos', {
            id: 'gateway',
            header: 'Gateway',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx) => (
                <div key={idx}>{info.gateway || '-'}</div>
              ))
          }),
          columnHelper.accessor('paymentReceiveInfos', {
            id: 'convenienceFee',
            header: 'Convenience Fee',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx) => (
                <div key={idx}>{info.convenienceFee || '-'}</div>
              ))
          }),
          columnHelper.accessor('paymentReceiveInfos', {
            id: 'cardOrMobileNo',
            header: 'Card/Mobile No',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx) => (
                <div key={idx}>{info.cardOrMobileNo}</div>
              ))
          }),
          columnHelper.accessor('paymentReceiveInfos', {
            id: 'receivedAmount',
            header: 'Transaction Amount',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx) => (
                <div key={idx}>{formatTableNumber(info.receivedAmount)}</div>
              ))
          })
        ]
      })
    ],
    [columnHelper]
  );

  const handlePostReport = (data) => {
    setFilters(data);
    postBookingReport({ ...data, page: 1, size: size });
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
                title="Sales Report List"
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

