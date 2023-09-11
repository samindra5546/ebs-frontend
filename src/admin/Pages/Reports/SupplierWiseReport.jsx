import { Table } from "react-bootstrap";
import useUrlPagination from "../../../hooks/useUrlPagination";
import { useGetAllFilterData } from "../../Components/Common/Filter/useFilterData";
import TablePagination from "../../Components/Common/TableComponents/TablePagination";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import TableLoaderSkeleton from "../../Components/SharedLayouts/TableLoaderSkeleton";
import { ReportFilter } from "../../Components/Common/Filter/ReportFilter";

const SupplierWiseReport = () => {
  const { page, size, fromDate, toDate } = useUrlPagination();

  const topicName = "SupplierWiseSalesReport";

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
      <PageTitle activeMenu={"Supplier Wise Report"} motherMenu={"Reports"} />
      <div className="col-lg-12">
        <div className="row">
          <div className="col-lg-12">
            <ReportFilter
              title={"Supplier Wise Report"}
              topicName={topicName}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Supplier Wise Report</h4>
            {/* <TableSearchBar /> */}
          </div>

          <div className="card-body">
            <Table responsive className="primary-table-bordered table-bordered">
              <thead className="thead-primary text-center">
                <tr>
                  <th>SL</th>
                  <th>Supplier</th>
                  <th>Route</th>
                  <th>Sector</th>
                  <th>Career</th>
                  <th>Ticket Count</th>
                  <th>Gross Sale</th>
                  <th>Net Sale</th>
                </tr>
              </thead>
              {isLoading && <TableLoaderSkeleton />}
              <tbody>
                {mainData?.data?.map((item, i) => (
                  <tr key={i}>
                    <td>{(page - 1) * size + (i + 1)}</td>
                    <td>{item.supplier}</td>
                    <td>{item.route}</td>
                    <td>{item.sector}</td>
                    <td>{item.career}</td>
                    <td>{item.ticketCount}</td>
                    <td>{item.grossSale}</td>
                    <td>{item.netSale}</td>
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

export default SupplierWiseReport;
