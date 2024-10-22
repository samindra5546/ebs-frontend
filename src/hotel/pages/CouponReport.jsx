import { Fragment, useEffect, useRef, useState } from 'react';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';
// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import { usePostMutation } from '../../shared/api/Mutations';
import { exportToExcelCsv } from '../../utilities/exportPdfUtils';
import ReportFilter from './ReportFilter';
import { CustomTable } from '../../shared/components/table/CustomTable';
import useTableColumn from '../../shared/hooks/useTableColumn';
const CouponReport = () => {
  const [apiUrl, setApiUrl] = useState('');

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, searchQuery) => {
    exportToExcelCsv({
      apiEndoint: `/api/v1/admin/generalReport/couponReport?Type=${downloadType}&${searchQuery}`,
      fileName: 'CouponReport',
      type: downloadType
    });
  };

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
      name: 'couponCode'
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
      <PageTitle activeMenu={'Coupon-Report'} motherMenu="Coupon-Reports" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header">
              <h4 className="card-title">Coupon Report Filter</h4>
            </div>
            <div className="card-body">
              <ReportFilter
                searchFields={searchFields}
                reportDonwloadhandler={reportDonwloadhandler}
                apiUrl={apiUrl}
                setApiUrl={setApiUrl}
                postCouponReport={postCouponReport}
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
export default CouponReport;

