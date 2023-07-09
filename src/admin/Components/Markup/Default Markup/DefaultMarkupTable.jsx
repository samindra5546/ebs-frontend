import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

const DefaultMarkupTable = ({
  allMarkUp,
  allDefaultMarkUpLoading,
  page,
  setPage,
  size,
  setSize,
  userUpdateHandler,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [markUpId, setMarkUpId] = useState("");

  // user Delete mutation
  const { mutate: serviceDeleteMutate, isLoading: userDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(
          `/api/DefaultMarkUp/Delete?MarkUpId=${markUpId}`
        ),

      {
        enabled: !!markUpId,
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
  const markUpDaleteHandler = (id) => {
    // eslint-disable-next-line no-restricted-globals
    // const confirmed = confirm("Are you sure to delete?");
    setOpen(true);
    if (id) {
      setMarkUpId(id);
    } else {
      setMarkUpId("");
    }
  };
  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={serviceDeleteMutate}
        />
      )}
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
              Mark Up Type
            </th>
            <th scope="col" className="">
              Mark Up Amount
            </th>
            <th scope="col" className="">
              Discount Type
            </th>
            <th scope="col" className="">
              Discount Amount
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
            {allMarkUp?.data?.data?.map(
              (
                {
                  supplierName,
                  markUpType,
                  markUpAmount,
                  discountType,
                  discountAmount,
                  id: markup_id,
                },
                idx
              ) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{supplierName}</td>
                  <td>{markUpType}</td>
                  <td>{markUpAmount}</td>
                  <td>{discountType}</td>
                  <td>{discountAmount}</td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => userUpdateHandler(markup_id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(userDeleteLoading && markUpId === markup_id) ? (
                        <Loader userDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            markUpDaleteHandler(markup_id);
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
        )}
      </Table>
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
          totalPages={allMarkUp?.data?.totalPages}
        />
      </div>
    </>
  );
};

export default DefaultMarkupTable;
