import { Fragment, useState } from 'react';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';

// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import {
  useGetQuery,
  usePostFileMutation,
  usePostMutation
} from '../../shared/api/Mutations';
import { CustomTable } from '../../shared/components/table/CustomTable';
import useTableColumn from '../../shared/hooks/useTableColumn';
import ReportFilter from './ReportFilter';
import moment from 'moment';
import useUrlPagination from '../../shared/hooks/useUrlPagination';
import * as yup from 'yup';
const EMIReport = () => {
  const [apiUrl, setApiUrl] = useState('');

  const { mutate: cpCreateMutate } = usePostFileMutation('/emi/report/', {});
  //download exel/CSV file handler
  const reportDownloadHandler = (downloadType, searchQuery) => {
    const newSearchParam = {
      ...searchQuery,
      bankInfoId: Number(searchQuery.bankInfoId)
    };
    cpCreateMutate(newSearchParam);
  };

  const { data: bankInfoList } = useGetQuery(['bank-info'], `/bank/info/`);
  const {
    mutate: postEMIReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`/emi/report/data`);

  const searchFields = [
    {
      name: 'fromDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'toDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999)
      }
    },
    {
      label: 'Bank',
      name: 'bankInfoId',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: bankInfoList
      }
    }
  ];
  const { setPage } = useUrlPagination();

  const columnsData = [
    {
      key: 'transactionDate',
      header: () => <span>Transaction Date</span>
    },
    {
      key: 'cardNumber',
      header: () => <span>Card Number</span>
    },
    {
      key: 'cardHolderName',
      header: () => <span>Card Holder Name</span>
    },
    {
      key: 'paymentAmount',
      header: () => <span>Payment Amount</span>
    },
    {
      key: 'bankApprovalCode',
      header: () => <span>Bank Approval Code</span>
    },
    {
      key: 'bookingId',
      header: () => <span>Booking ID</span>
    },
    {
      key: 'issuingBankName',
      header: () => <span>Issuing Bank Name</span>
    },
    {
      key: 'remarks',
      header: () => <span>Remarks</span>
    },
    {
      key: 'emimonth',
      header: () => <span>EMI Month</span>
    }
  ];

  const { columnData } = useTableColumn({ columnsData });
  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDTHH:mm'),
    toDate: moment().format('YYYY-MM-DDTHH:mm')
  };

  const onFormSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;
    // TODO: Temporarily subtracting 6 hours due to date picker component timezone issues.
    // This should be removed once the date picker component is fixed.
    let newData = {
      ...data,
      fromDate: moment(data?.fromDate)
        .subtract(6, 'hours')
        .format('YYYY-MM-DDTHH:mm'),
      toDate: moment(data?.toDate)
        .subtract(6, 'hours')
        .format('YYYY-MM-DDTHH:mm')
    };
    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', newData);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', newData);
      return;
    }

    setApiUrl(data);
    setPage(1);
    postEMIReport(newData);
  };
  const schema = yup.object({
    fromDate: yup
      .string()
      .required('From date is required')
      .test('minToday', 'From date cannot be greater than today', (value) =>
        value ? moment(value).isSameOrBefore(moment(), 'day') : true
      ),
    toDate: yup
      .string()
      .required('To date is required')
      .test(
        'minFromDate',
        'To date cannot be less than from date',
        function (value) {
          const { fromDate } = this.parent;
          return value && fromDate
            ? moment(value).isSameOrAfter(moment(fromDate))
            : true;
        }
      ),
    bankInfoId: yup.string().required('Selecting a bank is required')
  });
  return (
    <Fragment>
      <PageTitle
        activeMenu={'/hotel-emi-report'}
        motherMenu="General Reports"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header">
              <h4 className="card-title">EMI Report Filter</h4>
            </div>
            <div className="card-body">
              <ReportFilter
                searchFields={searchFields}
                reportDownloadHandler={reportDownloadHandler}
                apiUrl={apiUrl}
                setApiUrl={setApiUrl}
                postReport={postEMIReport}
                defaultValues={defaultValues}
                onSubmit={onFormSubmit}
                schema={schema}
              />
            </div>
            {/* new filter end  */}
            {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />}
            {allData?.data && apiUrl && (
              <CustomTable
                isLoading={allDataLoading}
                columns={columnData}
                data={allData?.data}
                title="EMI Report List"
              />
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};
export default EMIReport;

