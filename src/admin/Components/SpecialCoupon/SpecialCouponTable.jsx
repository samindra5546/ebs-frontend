import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import Loader from "../SharedLayouts/Loader";
import ConfirmModal from "../SharedLayouts/ConfirmModal";
import { Table } from "react-bootstrap";
import ReactPagination from "../SharedLayouts/ReactPagination";
import { set } from "nprogress";
import Swal from "sweetalert2";
import { deleteConfirmation } from "../../helper/deleteConfirmation";

const SpecialCouponTable = ({
  allCoupons,
  allCouponsLoading,
  page,
  setPage,
  size,
  setSize,
  couponUpdateHandler,
  refetch,
  reset,
  setSpecialCouponId: setSpecialCouponIdFromParent,
}) => {
  const [couponId, setCouponId] = useState("");

  // coupon Delete mutation
  const { mutate: couponDeleteMutate, isLoading: couponDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(`/api/SpecialCoupon/Delete/${couponId}`),
      {
        enabled: !!couponId,
        onSuccess: (response) => {
          Swal.fire("Deleted!", `${response.data.message}`, "success");
          notifySuccess(response.data.message);
          refetch();
          reset();
          setSpecialCouponIdFromParent("");
          setCouponId("");
        },
        onError: (errors) => {
          notifyError(errors.response.data.message);
        },
      }
    );
  const couponDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCouponId(id);
          couponDeleteMutate();
        }
      });
    }
  };
  if (couponDeleteLoading || allCouponsLoading) {
    return <Loader couponDeleteLoading />;
  }

  return (
    <>
      {Boolean(allCouponsLoading) ? (
        <Loader allCouponsLoading />
      ) : (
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
              <th scope="col" className="">
                Discount Value
              </th>
              <th scope="col" className="">
                Valid From
              </th>
              <th scope="col" className="">
                Valid To
              </th>
              <th scope="col" className="">
                Maximum Use Limit
              </th>
              <th scope="col" className="text-center" style={{ width: "7%" }}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {allCoupons?.data?.data?.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center text-danger ">
                  No data found
                </td>
              </tr>
            )}
            {allCoupons?.data?.data?.map((item, idx) => {
              const {
                code,
                discountValue,
                validFrom,
                validTo,
                maximumUseLimit,
                coupoId: coupon_id,
                discountType,
              } = item;
              return (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{code}</td>
                  <td>{discountType === 1 ? "Fixed" : "Percentage"}</td>
                  <td>{discountValue}</td>
                  <td>{validFrom}</td>
                  <td>{validTo}</td>
                  <td>{maximumUseLimit}</td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => couponUpdateHandler(item)}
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
              );
            })}
          </tbody>
        </Table>
      )}
      {allCoupons?.data?.data?.length > 0 && (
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
      )}
    </>
  );
};

export default SpecialCouponTable;
