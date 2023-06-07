import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import Loader from "../../SharedLayouts/Loader";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import { Table } from "react-bootstrap";
import ReactPagination from "../../SharedLayouts/ReactPagination";

const CompanyTable = ({
  allcompanies,
  page,
  setPage,
  size,
  setSize,
  companyUpdateHandler,
  allCompaniesLoading,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [companyId, setCompanyId] = useState("");

  // compnay Delete mutation
  const { mutate: companyDeleteMutate, isLoading: companyDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(
          `/api/Company/Delete?CompanyId=${companyId}`
        ),

      {
        enabled: !!companyId,
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
          } else if (!response.data.isSuccess) {
            notifyError(response.data.message);
          }
        },
        onError: (errors) => {
          console.log("error", errors);
          notifyError(errors.message);
        },
      }
    );
  const companyDeleteHandler = (id) => {
    // eslint-disable-next-line no-restricted-globals
    // const confirmed = confirm("Are you sure to delete?");
    setOpen(true);
    if (id) {
      setCompanyId(id);
    } else {
      setCompanyId("");
    }
  };

  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={companyDeleteMutate}
        />
      )}
      {Boolean(allCompaniesLoading) ? (
        <Loader allCompaniesLoading />
      ) : (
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

          <tbody>
            {allcompanies?.data?.data?.map(
              ({ companyName, organizationName, id }, i) => (
                <tr key={i}>
                  <th className="text-center">{(page - 1) * size + (i + 1)}</th>
                  <td>{companyName}</td>
                  <td>{organizationName}</td>
                  {/* <td>
                    {isActive ? (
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
                  </td> */}
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => companyUpdateHandler(id)}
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
              )
            )}
          </tbody>
        </Table>
      )}
      <div className="d-flex gap-2 justify-content-between align-items-center">
        <div>
          <select
            defaultValue=""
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
    </>
  );
};

export default CompanyTable;
