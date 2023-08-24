import React from "react";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../../Components/Common/TableComponents/TableSearchBar";
import { Table } from "react-bootstrap";
import ReactPagination from "../../Components/SharedLayouts/ReactPagination";

const data = [
  {
    sl: 1,
    supplier: "Biman Bangladesh Airlines",
    route: "DAC-CGP",
    sector: "DAC-CGP",
    career: "BG",
    ticketCount: 1,
    grossSale: 1000,
    netSale: 1000,
  },
  {
    sl: 2,
    supplier: "US Bangla Airlines",
    route: "CGP-DAC",
    sector: "CGP-DAC",
    career: "BS",
    ticketCount: 1,
    grossSale: 1000,
    netSale: 1000,
  },
];

const SupplierWiseReport = () => {
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();
  return (
    <div>
      <PageTitle activeMenu={"Supplier Wise Report"} motherMenu={"Reports"} />
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Supplier Wise Report</h4>
            <TableSearchBar />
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
              <tbody>
                {data.map((item, i) => (
                  <tr key={i}>
                    <td>{item.sl}</td>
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

            {!!data?.totalPages && (
              <div className="d-flex gap-2 justify-content-between align-items-center">
                <div>
                  <select
                    value={size}
                    name="page"
                    id="page"
                    className="form-select"
                    onChange={(e) => setSize(e.target.value)}
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
                <ReactPagination
                  currentPage={page}
                  setCurrentPage={setPage}
                  totalPages={data?.totalPages}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupplierWiseReport;
