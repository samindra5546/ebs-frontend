import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import Loader from "../../SharedLayouts/Loader";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import { Table } from "react-bootstrap";
import CustomPagination from "../../SharedLayouts/CustomPagination";

const OrganizationTable = ({
  allOrganizations,
  page,
  setPage,
  size,
  setSize,
  organizationUpdateHandler,
  allOrganizationsLoading,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [orgId, setOrgId] = useState("");

  // organization Delete mutation
  const { mutate: orgDeleteMutate, isLoading: orgDeleteLoading } = useMutation(
    (payload) =>
      globalAxiosInstance.delete(
        `/api/Organization/Delete?OrganizationId=${orgId}`
      ),

    {
      enabled: !!orgId,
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
  const orgDeleteHandler = (id) => {
    // eslint-disable-next-line no-restricted-globals
    // const confirmed = confirm("Are you sure to delete?");
    setOpen(true);
    if (id) {
      setOrgId(id);
    } else {
      setOrgId("");
    }
  };

  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={orgDeleteMutate}
        />
      )}
      {Boolean(allOrganizationsLoading) ? (
        <Loader allOrganizationsLoading />
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center">
                SL
              </th>
              <th scope="col" className="w-50">
                Orgnization Name
              </th>
              <th scope="col" className="">
                Status
              </th>
              <th scope="col" className="text-center">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {allOrganizations?.data?.data?.map(
              ({ organizationName, isActive, id }, i) => (
                <tr key={i}>
                  <th className="text-center">{(page - 1) * size + (i + 1)}</th>
                  <td>{organizationName}</td>
                  <td>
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
                  </td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => organizationUpdateHandler(id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(orgDeleteLoading && orgId === id) ? (
                        <Loader orgDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            orgDeleteHandler(id);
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
            className="form-control"
            onChange={(e) => {
              setSize(e.target.value);
              setPage(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={20}>20</option>
          </select>
        </div>
        <CustomPagination
          page={page}
          setPage={setPage}
          pagination={allOrganizations?.data?.totalPages}
          previous={allOrganizations?.data?.hasPreviousPage}
          next={allOrganizations?.data?.hasNextPage}
        />
      </div>
    </>
  );
};

export default OrganizationTable;
