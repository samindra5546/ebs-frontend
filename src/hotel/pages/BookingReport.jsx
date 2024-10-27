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
const BookingReport = () => {
  const [apiUrl, setApiUrl] = useState('');

  const { mutate: cpCreateMutate } = usePostFileMutation(
    '/admin/BookingReport/exportReport',
    {}
  );

  //download exel/CSV file handler
  const reportDownloadHandler = (downloadType, searchQuery) => {
    cpCreateMutate(searchQuery);
  };

  const {
    mutate: postBookingReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`/report/booking`);

  const searchFields = [
    {
      name: 'bookingDateFrom',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'bookingDateTo',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999)
      }
    },  
    {
      name: 'checkInDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'checkOutDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999)
      }
    },
    {
      name: 'bookingNumber'
    },
    {
      name: 'userId'
    },
    {
      name: 'userName'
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





  const columnsData = [
    {
      key: 'BookingNumber',
      header: () => <span>Booking Number</span>
    },
    {
      key: 'Supplier',
      header: () => <span>Supplier</span>
    },
    {
      key: 'Reference',
      header: () => <span>Reference</span>
    },
    {
      key: 'UserName',
      header: () => <span>User Name</span>
    }
  ];
  const { columnData } = useTableColumn({ columnsData });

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
                reportDownloadHandler={reportDownloadHandler}
                apiUrl={apiUrl}
                setApiUrl={setApiUrl}
                postReport={postBookingReport}
              />
            </div>
            {/* new filter end  */}
            {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />}
            {allData?.data && apiUrl && (
              <CustomTable
                isLoading={allDataLoading}
                columns={columnData}
                data={allData?.data?.content}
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

