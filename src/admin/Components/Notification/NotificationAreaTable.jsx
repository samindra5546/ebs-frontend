import React, { useState } from "react";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { notifySuccess } from "../SharedLayouts/Toaster";
import { useMutation } from "@tanstack/react-query";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../SharedLayouts/TableLoaderSkeleton";
import Loader from "../SharedLayouts/Loader";
import ReactPagination from "../SharedLayouts/ReactPagination";
import Swal from "sweetalert2";
import { deleteConfirmation } from "../../helper/deleteConfirmation";

const NotificationAreaTable = ({
  data,
  dataLoading,
  updateHandler,
  page,
  setPage,
  size,
  setSize,
  refetch,
  reset,
  setNotificationId: setNotificationIdFromParent,
}) => {
  const [notificationId, setNotificationId] = useState("");

  const { mutate: deleteMutate, isLoading: deleteLoading } = useMutation(
    () => globalAxiosInstance.delete(`/api/Coupon/Delete/${couponId}`),
    {
      onSuccess: () => {
        Swal.fire("Deleted!", "Entry has been deleted.", "success");
        refetch();
      },
      onError: ({ response }) => {
        notifyError(response.data.message ?? "Something went wrong!");
      },
    }
  );

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setNotificationId(id);
          deleteMutate();
        }
      });
    }
  };

  if (deleteLoading || dataLoading) {
    return <Loader deleteLoading />;
  }

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              SL
            </th>
            <th scope="col" className="">
              Name
            </th>
            <th scope="col" className="">
              Status
            </th>
            <th scope="col" className="text-center" style={{ width: "7%" }}>
              Action
            </th>
          </tr>
        </thead>
        {dataLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {data?.data?.data?.length === 0 && (
              <tr>
                <td colSpan="4">
                  <span className="text-danger">No data found</span>
                </td>
              </tr>
            )}
            {data?.data?.data?.map(
              ({ code, coupoId: coupon_id, discountType }, idx) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{code}</td>
                  <td>{discountType}</td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => couponUpdateHandler(coupon_id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(
                        deleteLoading && notificationId === coupon_id
                      ) ? (
                        <Loader couponDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            deleteHandler(coupon_id);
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
      {data?.data?.data?.length > 0 && (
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
            totalPages={data?.data?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default NotificationAreaTable;
