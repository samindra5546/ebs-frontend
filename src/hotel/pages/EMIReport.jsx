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
const exampleJSON = [
  {
    id: 4,
    name: 'bank asia'
  },
  {
    id: 2,
    name: 'ab bank'
  }
];
const EMIReport = () => {
  const [apiUrl, setApiUrl] = useState('');

  const { mutate: cpCreateMutate } = usePostFileMutation(
    '/api/v1/emi/report/',
    {}
  );
  //download exel/CSV file handler
  const reportDownloadHandler = (downloadType, searchQuery) => {
    console.log('Download Type-----', downloadType, searchQuery);
    const newSearchParam = {
      ...searchQuery,
      bankInfoId: Number(searchQuery.bankInfoId)
    };
    cpCreateMutate(newSearchParam);
  };

  const { data = [] } = useGetQuery([
    '/api/CommonDropdown/DropdownForBankInfo'
  ]);

  const {
    mutate: postEMIReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`api/v1/emi/report/data`);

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
        options: exampleJSON
      }
    }
  ];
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

  return (
    <Fragment>
      <PageTitle activeMenu={'EMI-Report'} motherMenu="General-Reports" />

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
                isBank={true}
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

