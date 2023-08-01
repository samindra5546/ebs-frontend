import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import { notifySuccess } from "../../SharedLayouts/Toaster";

const DefaultMarkupTable = ({
  allMarkups,
  allDefaultMarkUpLoading,
  page,
  setPage,
  size,
  setSize,
  defaultMarkUpUpdateHandler,
  refetch,
  reset,
  setMarkUpId: setMarkUpIdFromParent,
}) => {
  const [markUpId, setMarkUpId] = useState("");

  // user Delete mutation
  const { mutate: markupDeleteMutate, isLoading: userDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(`/api/DefaultMarkUp/Delete/${markUpId}`),
      {
        enabled: !!markUpId,
        onSuccess: (response) => {
          Swal.fire("Deleted!", `${response.data.message}`, "success");
          notifySuccess(response.data.message);
          refetch();
          reset();
          setMarkUpId("");
          setMarkUpIdFromParent("");
        },
        onError: handleOnErrorValidationMessage,
      }
    );
  const markUpDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setMarkUpId(id);
          markupDeleteMutate();
        }
      });
    }
  };
  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              SL
            </th>
            <th scope="col" className="">
              Supplier Name
            </th>
            <th scope="col" className="">
              Markup Type
            </th>
            <th scope="col" className="">
              Markup Value
            </th>
            <th scope="col" className="">
              Discount Type
            </th>
            <th scope="col" className="">
              Discount Value
            </th>
            <th scope="col" className="text-center" style={{ width: "7%" }}>
              Action
            </th>
          </tr>
        </thead>
        {allDefaultMarkUpLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allMarkups?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allMarkups?.data?.data?.map((item, idx) => {
                const {
                  supplierName,
                  markupType,
                  markupValue,
                  discountType,
                  discountValue,
                  id: markup_id,
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{supplierName}</td>
                    <td>{markupType === "F" ? "Flat" : "Percentage"}</td>
                    <td>{markupValue}</td>
                    <td>{discountType === "F" ? "Flat" : "Percentage"}</td>
                    <td>{discountValue}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => defaultMarkUpUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(
                          userDeleteLoading && markUpId === markup_id
                        ) ? (
                          <Loader userDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              markUpDeleteHandler(markup_id);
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
      {allMarkups?.data?.data?.length > 0 && (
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
            totalPages={allMarkups?.data?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default DefaultMarkupTable;
