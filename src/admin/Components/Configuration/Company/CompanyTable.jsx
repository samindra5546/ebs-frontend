import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import { notifyError } from "../../SharedLayouts/Toaster";

const CompanyTable = ({
  allcompanies,
  page,
  setPage,
  size,
  setSize,
  companyUpdateHandler,
  allCompaniesLoading,
  refetch,
  reset,
  setCompanyId: setCompanyIdFromParent,
}) => {
  const [companyId, setCompanyId] = useState("");

  // compnay Delete mutation
  const { mutate: companyDeleteMutate, isLoading: companyDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(`/api/Company/Delete/${companyId}`),
      {
        enabled: !!companyId,
        onSuccess: (response) => {
          Swal.fire("Deleted!", `${response.data.message}`, "success");
          refetch();
          reset();
          setCompanyIdFromParent("");
        },
        onError: (errors) => {
          notifyError(errors.response.data.message);
        },
      }
    );
  const companyDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCompanyId(id);
          companyDeleteMutate();
        }
      });
    }
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col" className="w-25">
              Company Name
            </th>
            <th scope="col" className="w-25">
              Organization Name
            </th>
            {/* <th scope="col" className="">
                Status
              </th> */}
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>
        {allCompaniesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allcompanies?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allcompanies?.data?.data?.map((item, i) => {
                const { id, name, organizationName } = item;
                return (
                  <tr key={i}>
                    <th className="text-center">
                      {(page - 1) * size + (i + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{organizationName}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => companyUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(companyDeleteLoading && companyId === id) ? (
                          <Loader companyDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              companyDeleteHandler(id);
                            }}
                          >
                            <i className="fa fa-trash"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        )}
      </Table>
      {allcompanies?.data?.data?.length > 0 && (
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
            totalPages={allcompanies?.data?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default CompanyTable;
