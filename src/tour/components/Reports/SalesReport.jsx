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
import ReportFilter from '../../../hotel/pages/ReportFilter';
import { createColumnHelper } from '@tanstack/react-table';
import { maxTwoDigitsAfterDecimal } from '../../../tour/tour-utils/helperUtils';
import useHookForm from '../../../shared/hooks/useHookForm';
import { removeEmptyValues } from '../../../hotel/utils';

const SalesReport = () => {
  // Hooks
  const { setPage } = useUrlPagination();

  // States
  const [apiUrl, setApiUrl] = useState('');
  const [filters, setFilters] = useState([]);
  const { page, size, setPagination } = useUrlPagination();

  // Mutations
  const { mutate: cpCreateMutate } = usePostFileMutation(
    '/tourReports/sales/download',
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
    'tourReports/dateTypes'
  );
  const { data: packageNameDropdown } = useGetQuery(
    ['package-name-list'],
    'tourPackages/packageNameDropdown'
  );

  const {
    mutate: postSalesReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`/tourReports/sales/view`, {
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
    // bookingNumber: '',
    packageName: ''
    // email: '',
    // contactNo: ''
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
    // email: yup.string().trim().optional(),
    // bookingNumber: yup.string().trim().optional(),
    packageName: yup.mixed().notRequired()
    // contactNo: yup.string().trim().optional()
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

  const handlePackageChange = (event, onChange) => {
    // const selectedValue = event?.target?.value || null;

    // Update the form value
    onChange(event);

    // Optionally clear related dependent fields
    // Example: reset date fields or any others based on package selection
    // if (!selectedValue) {
    //   setValue('fromDate', '');
    //   setValue('toDate', '');
    // }

    // Optional: trigger validation if needed
    // trigger(['fromDate', 'toDate']);
  };

  // handle form reset
  const onFormReset = useCallback(() => {
    reset(defaultValues);
    setApiUrl('');
  }, [reset]);

  // formatting date type list for select input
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
      name: 'packageName',
      controller: CustomAdvanceSelect,
      required: false,
      inputProps: {
        options: packageNameDropdown,
        hideLabel: true,
        placeholder: 'Select Package',
        isRequired: false,
        isClearable: true,
        handleChange: handlePackageChange
      }
    }

    // {
    //   name: 'email'
    // },
    // {
    //   name: 'contactNo'
    // }
  ];

  const onSubmit = (data, e) => {
    const { packageName, fromDate, toDate, ...rest } = data;

    const submitter = e?.nativeEvent?.submitter;

    let newData = {
      ...rest,
      fromDate: fromDate ? moment(fromDate).format('YYYY-MM-DD') : '',
      toDate: toDate ? moment(toDate).format('YYYY-MM-DD') : '',
      packageId: packageName?.id
      // email: data?.email ? data.email.trim() : null,
      // contactNo: data?.contactNo ? data.contactNo.trim() : null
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
  // const renderArrayAsLines = (value) => {
  //   if (Array.isArray(value) && value.length > 0) {
  //     return (
  //       <div>
  //         {value.map((item, index) => (
  //           <span className="d-block" key={index}>
  //             {item}
  //           </span>
  //         ))}
  //       </div>
  //     );
  //   }
  //   return value;
  // };

  // column helper instance for react table grouping
  const columnHelper = createColumnHelper();

  // grouped columns
  const columnsData = useMemo(
    () => [
      { key: 'bookingNumber', header: () => <span>Booking Number</span> },
      columnHelper.group({
        header: 'Package Information',
        columns: [
          columnHelper.accessor('packageName', {
            header: 'Package Name'
          }),
          columnHelper.accessor('packageCode', {
            header: 'Package Code'
          })
        ]
      }),
      columnHelper.group({
        header: 'Customer Information',
        columns: [
          columnHelper.accessor('userId', {
            header: 'User ID'
          }),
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
          columnHelper.accessor('bookingDate', {
            header: 'Booking Date'
          }),
          columnHelper.accessor('packageType', {
            header: 'Package Type'
          }),
          columnHelper.accessor('duration', {
            header: 'Duration'
          }),
          columnHelper.accessor('journeyDate', {
            header: 'Journey Date'
          }),
          columnHelper.accessor('returnDate', {
            header: 'Return Date'
          })
        ]
      }),
      columnHelper.group({
        header: 'PAX',
        columns: [
          columnHelper.accessor('noOfAdult', {
            header: 'Adult',
            cell: (props) => (
              <span className="d-block text-end">{props.getValue()}</span>
            )
          }),
          columnHelper.accessor('noOfChild', {
            header: 'Child',
            cell: (props) => (
              <span className="d-block text-end">{props.getValue()}</span>
            )
          }),
          columnHelper.accessor('noOfInfant', {
            header: 'Infant',
            cell: (props) => (
              <span className="d-block text-end">{props.getValue()}</span>
            )
          })
        ]
      }),
      columnHelper.group({
        header: 'Selling Price Information',
        columns: [
          columnHelper.accessor('totalPackageCostPrice', {
            header: 'Total Package Cost Price',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('appliedMarkup', {
            header: 'Applied Markup',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('packagePriceAfterMarkup', {
            header: 'Package Price After Markup',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('discountPercentage', {
            header: 'Discount in %',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('discountAmount', {
            header: 'Discount in Amount',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('totalConvenienceFee', {
            header: 'Convenience Fee',
            cell: (props) => renderArrayAsParagraphs(props.getValue())
          }),
          columnHelper.accessor('packageSalesPrice', {
            header: 'Package Sales Price',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('totalPaid', {
            header: 'Paid Amount',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('totalDue', {
            header: 'Payment Due',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Package Price Purchase Information',
        columns: [
          columnHelper.accessor('hotelPurchaseAmount', {
            header: 'Hotel',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('flightPurchaseAmount', {
            header: 'Flight',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('transferPurchaseAmount', {
            header: 'Transfer',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('activitiesPurchaseAmount', {
            header: 'Activities',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Additional Purchase Information',
        columns: [
          columnHelper.accessor('totalGatewayCharge', {
            header: 'Gateway Fee',
            cell: (props) => formatTableNumber(props.getValue())
          }),
          columnHelper.accessor('totalPurchasePrice', {
            header: 'Total Purchase Price',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Profit/Loss',
        columns: [
          columnHelper.accessor('netProfitLoss', {
            header: 'Gross Profit/Loss',
            cell: (props) => formatTableNumber(props.getValue())
          })
        ]
      }),
      columnHelper.group({
        header: 'Paid Details',
        columns: [
          columnHelper.accessor('paymentRelatedInfo', {
            id: 'transactionId',
            header: 'Transaction ID',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx, arr) => (
                <div key={idx}>
                  {info.transactionId}
                  {idx !== arr.length - 1 && <hr className="custom-divider" />}
                </div>
              ))
          }),
          columnHelper.accessor('paymentRelatedInfo', {
            id: 'transactionDate',
            header: 'Transaction Date',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx, arr) => (
                <div key={idx}>
                  {info.transactionDate}
                  {idx !== arr.length - 1 && <hr className="custom-divider" />}
                </div>
              ))
          }),
          columnHelper.accessor('paymentRelatedInfo', {
            id: 'paymentGateway',
            header: 'Gateway',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx, arr) => (
                <div key={idx}>
                  {info.gateway || '-'}
                  {idx !== arr.length - 1 && <hr className="custom-divider" />}
                </div>
              ))
          }),
          columnHelper.accessor('paymentRelatedInfo', {
            id: 'convenienceFee',
            header: 'Convenience Fee',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx, arr) => (
                <div key={idx}>
                  {info.convenienceFee || '-'}
                  {idx !== arr.length - 1 && <hr className="custom-divider" />}
                </div>
              ))
          }),

          columnHelper.accessor('paymentRelatedInfo', {
            id: 'cardOrMobileNo',
            header: 'Card/Mobile No',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx, arr) => (
                <div key={idx}>
                  {info.cardOrMobileNo}
                  {idx !== arr.length - 1 && <hr className="custom-divider" />}
                </div>
              ))
          }),
          columnHelper.accessor('paymentRelatedInfo', {
            id: 'transactionAmount',
            header: 'Transaction Amount',
            cell: ({ getValue }) =>
              getValue()?.map((info, idx, arr) => (
                <div key={idx}>
                  {formatTableNumber(info.transactionAmount)}
                  {idx !== arr.length - 1 && <hr className="custom-divider" />}
                </div>
              ))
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
    postSalesReport({ ...newData, page: 1, size: size });
  };

  useEffect(() => {
    if (page && size && allData) {
      postSalesReport({ ...filters, page: page, size: size });
    }
  }, [page, size]);

  const { columnData } = useTableColumn({ columnsData });

  const downloadOption = ['excel'];

  return (
    <Fragment>
      <PageTitle activeMenu={'Sales-Report'} motherMenu="Sales-Reports" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header">
              <h4 className="card-title">Sales Report Filter</h4>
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
export default SalesReport;

