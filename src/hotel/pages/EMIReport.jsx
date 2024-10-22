import { Fragment, useEffect, useState } from 'react';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';

// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import { useGetQuery, usePostMutation } from '../../shared/api/Mutations';
import { CustomTable } from '../../shared/components/table/CustomTable';
import useTableColumn from '../../shared/hooks/useTableColumn';
import { exportToExcelCsv } from '../../utilities/exportPdfUtils';
import ReportFilter from './ReportFilter';
const exampleJSON = [
  {
    id: 1,
    name: 'bank asia'
  },
  {
    id: 2,
    name: 'ab bank'
  }
];
const EMIReport = () => {
  const [apiUrl, setApiUrl] = useState('');

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, searchQuery) => {
    exportToExcelCsv({
      apiEndoint: `/api/v1/admin/generalReport/couponReport?Type=${downloadType}&${searchQuery}`,
      fileName: 'CouponReport',
      type: downloadType
    });
  };

  const { data = [] } = useGetQuery([
    '/api/CommonDropdown/DropdownForBankInfo'
  ]);

  const {
    mutate: postCouponReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`api/v1/admin/generalReport/couponReport`, {
    onSuccess: (response) => {
      // Do something with the response, e.g., display success message
    },
    onError: (error) => {
      // Handle the error, e.g., display an error message
    }
  });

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
      key: 'couponType',
      header: () => <span>Coupon Type</span>
    },
    {
      key: 'code',
      header: () => <span>Coupon Code</span>
    },
    {
      key: 'bookingCount',
      header: () => <span>Booking Count</span>
    },
    {
      key: 'couponDiscountAmount',
      header: () => <span>Coupon Discount Amount</span>
    },
    {
      key: 'specialCouponDiscountAmount',
      header: () => <span>Special Coupon Discount Amount</span>
      // cell: (p) => dateFormatterWithTime(p.getValue())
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
                reportDonwloadhandler={reportDonwloadhandler}
                apiUrl={apiUrl}
                setApiUrl={setApiUrl}
                postCouponReport={postCouponReport}
                isBank={true}
              />
            </div>
            {/* new filter end  */}
            {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />}
            {allData?.data && apiUrl && (
              <CustomTable
                isLoading={allDataLoading}
                columns={columnData}
                data={allData?.data?.content}
                title="Coupon List"
              />
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};
export default EMIReport;

