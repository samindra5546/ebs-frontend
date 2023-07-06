import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import ConfirmModal from "../SharedLayouts/ConfirmModal";
import Loader from "../SharedLayouts/Loader";
import ReactPagination from "../SharedLayouts/ReactPagination";
import TableLoaderSkeleton from "../SharedLayouts/TableLoaderSkeleton";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";

const CouponTable = ({
  allCoupons,
  allCouponsLoading,
  page,
  setPage,
  size,
  setSize,
  couponUpdateHandler,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [couponId, setCouponId] = useState("");

  // coupon Delete mutation
  const { mutate: couponDeleteMutate, isLoading: couponDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(`/api/Coupon/Delete?CouponId=${couponId}`),

      {
        enabled: !!couponId,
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
  const couponDeleteHandler = (id) => {
    // eslint-disable-next-line no-restricted-globals
    // const confirmed = confirm("Are you sure to delete?");
    setOpen(true);
    if (id) {
      setCouponId(id);
    } else {
      setCouponId("");
    }
  };
  if (couponDeleteLoading || allCouponsLoading) {
    return <Loader couponDeleteLoading />;
  }

  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={couponDeleteMutate}
        />
      )}
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              SL
            </th>
            <th scope="col" className="">
              Code
            </th>
            <th scope="col" className="">
              Discount Type
            </th>
            <th scope="col" className="text-center" style={{ width: "7%" }}>
              Action
            </th>
          </tr>
        </thead>
        {allCouponsLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {allCoupons?.data?.data?.map(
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
                        couponDeleteLoading && couponId === coupon_id
                      ) ? (
                        <Loader couponDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            couponDeleteHandler(coupon_id);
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
          totalPages={allCoupons?.data?.totalPages}
        />
      </div>
    </>
  );
};

export default CouponTable;
