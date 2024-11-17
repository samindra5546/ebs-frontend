import { Fragment, useState } from 'react';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';
// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import {
  usePostFileMutation,
  usePostMutation
} from '../../shared/api/Mutations';
import { CustomTable } from '../../shared/components/table/CustomTable';
import useTableColumn from '../../shared/hooks/useTableColumn';
import ReportFilter from './ReportFilter';
import moment from 'moment';
import useUrlPagination from '../../shared/hooks/useUrlPagination';
import * as yup from 'yup'
const CouponReport = () => {
  const [apiUrl, setApiUrl] = useState('');

  const { mutate: cpCreateMutate } = usePostFileMutation(
    '/admin/couponReport/exportReport',
    {}
  );

  //download exel/CSV file handler
  const reportDownloadHandler = (searchQuery) => {
    cpCreateMutate(searchQuery);
  };

  const {
    mutate: postCouponReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`/admin/couponReport/couponReport`);
  const { setPage } = useUrlPagination();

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
      key: 'discountAmount',
      header: () => <span>Coupon Discount Amount</span>
    },
    {
      key: 'specialCouponDiscountAmount',
      header: () => <span>Special Coupon Discount Amount</span>
      // cell: (p) => dateFormatterWithTime(p.getValue())
    }
  ];
  const { columnData } = useTableColumn({ columnsData });
  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DD'),
    toDate: moment().format('YYYY-MM-DD')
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
        function(value) {
          const { fromDate } = this.parent;
          return value && fromDate
            ? moment(value).isSameOrAfter(moment(fromDate))
            : true;
        }
      ),
  });
  const onFormSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;
    let newData = {
      ...data,
      fromDate: moment(data?.fromDate).format('YYYY-MM-DD'),
      toDate: moment(data?.toDate).format('YYYY-MM-DD')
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
    postCouponReport(newData);
  };
  return (
    <Fragment>
      <PageTitle activeMenu={'/hotel-coupon-report'} motherMenu="General Reports" />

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
                reportDownloadHandler={reportDownloadHandler}
                apiUrl={apiUrl}
                setApiUrl={setApiUrl}
                postReport={postCouponReport}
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
                data={allData?.data?.content}
                title="Coupon Report List"
              />
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};
export default CouponReport;

