import React from "react";
import PageTitle from "../../Components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../hooks/useUrlPagination";
import { Table } from "react-bootstrap";
import ReactPagination from "../../Components/SharedLayouts/ReactPagination";
import { useQuery } from "@tanstack/react-query";
import { notifyError } from "../../Components/SharedLayouts/Toaster";
import { Filter } from "../../Components/Common/Filter/Filter";
import TableLoaderSkeleton from "../../Components/SharedLayouts/TableLoaderSkeleton";

const SupplierWiseReport = () => {
  const { page, size, setPage, setSize } = useUrlPagination();

  const { data: allSuppliersData, isLoading: allSuppliersLoading } = useQuery(
    [
      `/api/Report/GetSupplierWiseSalesReport?PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      },
    }
  );

  return (
    <div>
      <PageTitle activeMenu={"Supplier Wise Report"} motherMenu={"Reports"} />
      <div className="col-lg-12">
        <div className="row">
          <div className="col-lg-12">
            <Filter
              title={"Supplier Wise Report"}
              topicName={"GetSupplierWiseSalesReport"}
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
              {allSuppliersLoading && <TableLoaderSkeleton />}
              <tbody>
                {allSuppliersData?.data?.data.map((item, i) => (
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

            {allSuppliersData?.data?.data && (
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
                  totalPages={allSuppliersData?.data?.totalPages}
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
