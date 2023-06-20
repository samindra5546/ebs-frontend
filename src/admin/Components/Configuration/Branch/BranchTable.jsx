import React, { useState } from "react";
import { Table } from "react-bootstrap";

import { useMutation } from "@tanstack/react-query";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError } from "../../SharedLayouts/Toaster";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import Swal from "sweetalert2";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";

const BranchTable = ({
  allBranch,
  page,
  setPage,
  size,
  setSize,
  branchUpdateHandler,
  allBranchLoading,
  refetch,
  reset,
  setBranchId: setBranchIdFromParent,
}) => {
  const [branchId, setBranchId] = useState("");

  // service Delete mutation
  const { mutate: branchDeleteMutate, isLoading: branchDeleteLoading } =
    useMutation(
      (payload) => globalAxiosInstance.delete(`/api/Branch/Delete/${branchId}`),
      {
        enabled: !!branchId,
        onSuccess: (response) => {
          Swal.fire("Deleted!", `${response.data.message}`, "success");
          refetch();
          reset();
          setBranchIdFromParent("");
        },
        onError: (errors) => {
          notifyError(errors.response.data.message);
        },
      }
    );
  const branchDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setBranchId(id);
          branchDeleteMutate();
        }
      });
    }
  };

  return (
    <>
      {Boolean(allBranchLoading) ? (
        <Loader allBranchLoading />
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: "3%" }}>
                SL
              </th>
              <th scope="col" className="w-25">
                Branch Name
              </th>
              <th scope="col" className="w-25">
                Company Name
              </th>
              <th scope="col" className="w-25">
                Email
              </th>
              <th scope="col" className="w-25">
                Contact Number
              </th>
              <th scope="col" className="w-25">
                Facebook
              </th>
              <th scope="col" className="w-25">
                Instagram
              </th>
              <th scope="col" className="w-25">
                Youtube
              </th>
              <th scope="col" className="text-center" style={{ width: "5%" }}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {allBranch?.data?.data?.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center text-danger ">
                  No data found
                </td>
              </tr>
            )}
            {allBranch?.data?.data?.map(
              (
                {
                  name,
                  companyName,
                  email,
                  contactnumber,
                  facebookUrl,
                  instagramUrl,
                  youTubeUrl,
                  id: branch_id,
                },
                idx
              ) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{name}</td>
                  <td>{companyName}</td>
                  <td>{email}</td>
                  <td>{contactnumber}</td>
                  <td>{facebookUrl}</td>
                  <td>{instagramUrl}</td>
                  <td>{youTubeUrl}</td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => branchUpdateHandler(branch_id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(
                        branchDeleteLoading && branchId === branch_id
                      ) ? (
                        <Loader branchDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            branchDeleteHandler(branch_id);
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
      {allBranch?.data?.data?.length > 0 && (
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
            totalPages={allBranch?.data?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default BranchTable;
