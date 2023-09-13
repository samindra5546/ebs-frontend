import { Table } from "react-bootstrap";
import useUrlPagination from "../../../hooks/useUrlPagination";
import { useGetAllFilterData } from "../../Components/Common/Filter/useFilterData";
import TablePagination from "../../Components/Common/TableComponents/TablePagination";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import TableLoaderSkeleton from "../../Components/SharedLayouts/TableLoaderSkeleton";
import { ReportFilter } from "../../Components/Common/Filter/ReportFilter";
import TableEmptyMessage from "../../Components/SharedLayouts/TableEmptyMessage";

const BookingRatioReport = () => {
  const { page, size, fromDate, toDate } = useUrlPagination();

  const topicName = "BookingRatioReport";

  const { isLoading, mainData } = useGetAllFilterData(
    topicName,
    fromDate,
    toDate,
    page,
    size,
    // getTermNames(),
  );

  return (
    <div>
      <PageTitle activeMenu={"Booking Ratio Report"} motherMenu={"Reports"} />

      <div className="row">
        <div className="col-lg-12">
          <ReportFilter
            title={"Booking Ratio Report"}
            topicName={"BookingRatioReport"}
          />
        </div>
      </div>

      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Booking Ratio Report</h4>
            <TableSearchBar />
          </div>

          <div className="card-body">
            <Table responsive className="primary-table-bordered table-bordered">
              <thead className="thead-primary text-center">
                <tr>
                  <th>SL</th>
                  <th>User ID</th>
                  <th>Search Date</th>
                  <th>Journey Type</th>
                  <th>Routes</th>
                  <th>Class Type</th>
                  <th>Adults</th>
                  <th>Childs</th>
                  <th>Infants</th>
                  <th>Booking Date</th>
                  <th>Booking ID</th>
                  <th>Final Status</th>
                  <th>Ticket Status</th>
                  <th>Booking Ratio</th>
                </tr>
              </thead>
              {isLoading && <TableLoaderSkeleton />}
              {(mainData?.data?.length === 0 || !mainData?.data) && (
                <TableEmptyMessage />
              )}
              <tbody>
                {mainData?.data.map((item, i) => (
                  <tr key={i}>
                    <td>{(page - 1) * size + (i + 1)}</td>
                    <td>{item.userId}</td>
                    <td>{item.searchDate}</td>
                    <td>{item.journeyType}</td>
                    <td>{item.routes}</td>
                    <td>{item.classType}</td>
                    <td>{item.adults}</td>
                    <td>{item.childs}</td>
                    <td>{item.infants}</td>
                    <td>{item.bookingDate}</td>
                    <td>{item.bookingId}</td>
                    <td>{item.finalStatus}</td>
                    <td>{item.ticketStatus}</td>
                    <td>{item.bookingRatio}</td>
                  </tr>
                ))}
              </tbody>
            </Table>

            <TablePagination
              totalPages={mainData?.totalPages}
              totalRecords={mainData?.totalRecords}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingRatioReport;
