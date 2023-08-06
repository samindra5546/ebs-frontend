import moment from "moment";
import React, { Fragment } from "react";
import { Table } from "react-bootstrap";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";

const DynamicSupplierCommisionTable = ({
  data,
  dataLoading,
  page,
  setPage,
  size,
  setSize,
  updateHandler,
  refetch,
}) => {
  return (
    <Fragment>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col" className="w-25">
              Dynamic Supplier Commission Name
            </th>
            <th scope="col" className="w-25">
              Valid From
            </th>
            <th scope="col" className="w-25">
              Valid To
            </th>
            <th scope="col" className="w-25">
              Status
            </th>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>
        {dataLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              data?.data?.map((supplierCommission = {}, idx) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{supplierCommission?.name}</td>
                  <td>
                    {moment(supplierCommission?.validFrom).format(
                      "DD-MM-YYYY - h:mm A"
                    )}
                  </td>
                  <td>
                    {moment(supplierCommission?.validTo).format(
                      "DD-MM-YYYY - h:mm A"
                    )}
                  </td>
                  <td>
                    {supplierCommission?.isActive ? (
                      <div className="d-flex align-items-center">
                        <i className="fa fa-circle text-success me-1"></i>{" "}
                        Active
                      </div>
                    ) : (
                      <div className="d-flex align-items-center">
                        <i className="fa fa-circle text-danger me-1"></i>{" "}
                        Inactive
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => updateHandler(supplierCommission?.id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        )}
      </Table>

      {!!data?.totalRecords && (
        <div className="d-flex gap-2 justify-content-between align-items-center">
          <div>
            <select
              value={size}
              name="page"
              id="page"
              className="form-select"
              onChange={(e) => {
                setSize(e.target.value);
                setPage(1);
              }}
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
    </Fragment>
  );
};

export default DynamicSupplierCommisionTable;
