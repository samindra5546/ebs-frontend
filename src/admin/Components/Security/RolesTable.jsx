import React from "react";
import { Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import CustomPagination from "../SharedLayouts/CustomPagination";
import { PaginationControl } from "react-bootstrap-pagination-control";
// import "bootstrap/dist/css/bootstrap.min.css";

const RolesTable = ({ allRoles, page, setPage, size, roleUpdateHandler }) => {
  console.log(allRoles?.data);
  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="w-25">
              SL
            </th>
            <th scope="col">Role Name</th>
            <th scope="col">Status</th>
            <th scope="col" className="w-25">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {allRoles?.data?.data?.map(({ roleName, isActive, roleId }, idx) => (
            <tr key={idx}>
              <th>{(page - 1) * size + (idx + 1)}</th>
              <td>{roleName}</td>
              <td>
                {isActive ? (
                  <div className="d-flex align-items-center">
                    <i className="fa fa-circle text-success me-1"></i> Active
                  </div>
                ) : (
                  <div className="d-flex align-items-center">
                    <i className="fa fa-circle text-danger me-1"></i> Inactive
                  </div>
                )}
              </td>
              <td>
                <div className="d-flex">
                  <button
                    onClick={() => roleUpdateHandler(roleId)}
                    className="btn btn-primary shadow btn-xs sharp me-1"
                  >
                    <i className="fas fa-pencil-alt"></i>
                  </button>
                  <Link href="#" className="btn btn-danger shadow btn-xs sharp">
                    <i className="fa fa-trash"></i>
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      <div className="d-flex gap-2 justify-content-between align-items-center">
        <div>
          <select
            defaultValue="10"
            name="page"
            id="page"
            className="form-control"
          >
            <option value="10">10</option>
            <option value="15">15</option>
            <option value="20">20</option>
            <option value="25">25</option>
          </select>
        </div>
        <CustomPagination
          page={page}
          setPage={setPage}
          pagination={allRoles?.data?.totalPages}
          previous={allRoles?.data?.hasPreviousPage}
          next={allRoles?.data?.hasNextPage}
        />
        {/* <PaginationControl
          page={page}
          between={1}
          total={Math.ceil(allRoles?.data?.totalRecords / page)}
          limit={1}
          changePage={(page) => {
            setPage(page);
            console.log(page);
          }}
          ellipsis={1}
        /> */}
      </div>
    </>
  );
};

export default RolesTable;
