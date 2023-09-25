import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../../../admin/Components/SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../../admin/Components/SharedLayouts/TableEmptyMessage";
import Loader from "../../../admin/Components/SharedLayouts/Loader";
import TablePagination from "../../../admin/Components/Common/TableComponents/TablePagination";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import Swal from "sweetalert2";
import tourBackEnd from "../../tour-api/tourAxiosInstance";

const PackageTagTables = ({
                           allPackageTag,
                           page,
                           setPage,
                           size,
                           setSize,
                            packageTagUpdateHandler,
                           allPackageTagLoading,
                           refetch,
                           reset,
                           packageTagId: setPackageTagIdFromParent,
                         }) => {
  const [packageTagId, setPackageTagId] = useState("");

  // Package Tag Delete mutation
  const { mutate: packageTagDeleteMutate, isLoading: packageTagDeleteLoading } =
    useMutation(
      () => tourBackEnd.delete(`http://localhost:8081/api/v1/packageTag/deleteTag/${packageTagId}`),
      {
        enabled: !!packageTagId,
        onSuccess: (response) => {
          Swal.fire("Deleted!", `${response?.data}`, "success");
          refetch();
          reset();
          setPackageTagIdFromParent("");
        },
        // onError: handleOnErrorValidationMessage,
      },
    );
  const packageTagDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPackageTagId(id);
          packageTagDeleteMutate();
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
          <th scope="col">Tag Name</th>
          <th scope="col">Tag Description</th>
          <th scope="col">Color Code</th>
          <th scope="col">Next Trip Tag</th>
          <th scope="col">Applicable For Hajj and Umrah</th>
          <th scope="col">Status</th>
          <th scope="col" className="text-center" style={{ width: "5%" }}>
            Action
          </th>
        </tr>
        </thead>

        {allPackageTagLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
          {allPackageTag?.totalRecords === 0 ? (
            <TableEmptyMessage />
          ) : (
            allPackageTag?.contents.map((item, idx) => {
              const {
                id,
                tagName,
                tagDescription,
                isNextTripTag,
                isApplicableForHajjUmrah,
                colorCode,
                isActive
              } = item;
              return (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{tagName}</td>
                  <td>{tagDescription}</td>
                  <td className="text-center">
                    <input
                      type="color"
                      className=""
                      disabled
                      value={colorCode}
                      // defaultValue={colorCode ?? ""}
                    />
                  </td>
                  <td>
                    {isNextTripTag ? (
                      <div className="d-flex align-items-center">
                        <i className="fa fa-circle text-success me-1"></i> Yes
                      </div>
                    ) : (
                      <div className="d-flex align-items-center">
                        <i className="fa fa-circle text-danger me-1"></i> No
                      </div>
                    )}
                  </td>
                  <td>
                    {isApplicableForHajjUmrah ? (
                      <div className="d-flex align-items-center">
                        <i className="fa fa-circle text-success me-1"></i>{" "}
                        Yes
                      </div>
                    ) : (
                      <div className="d-flex align-items-center">
                        <i className="fa fa-circle text-danger me-1"></i>{" "}
                        No
                      </div>
                    )}
                  </td>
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
                        onClick={() => packageTagUpdateHandler(item)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(
                        packageTagDeleteLoading && packageTagId === id,
                      ) ? (
                        <Loader supplierDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            packageTagDeleteHandler(id);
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

      <TablePagination
        totalPages={allPackageTag?.totalPages}
        totalRecords={allPackageTag?.totalRecords}
      />
    </>
  );
};

export default PackageTagTables;
