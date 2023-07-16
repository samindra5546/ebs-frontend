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

const CouponTable = ({
  data,
  dataLoading,
  updateHandler,
  page,
  setPage,
  size,
  setSize,
  refetch,
}) => {
  const [couponId, setCouponId] = useState("");

  // coupon Delete mutation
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
          setCouponId(id);
          deleteMutate();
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
              Code
            </th>
            <th scope="col" className="">
              Payment method
            </th>
            <th scope="col" className="">
              Discount Type
            </th>
            <th scope="col" className="">
              Discount Amount
            </th>
            <th scope="col" className="">
              Valid From
            </th>
            <th scope="col" className="">
              Valid To
            </th>
            <th scope="col" className="">
              Status
            </th>
            <th scope="col" className="">
              Special Coupon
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
            {!data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              data?.data?.map(
                (
                  {
                    code,
                    id: coupon_id,
                    discountType,
                    discountValue,
                    couponPaymentMethods,
                    isActive,
                    isApplyWithSpecialCoupon,
                    validFrom,
                    validTo,
                  },
                  idx
                ) => (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{code}</td>
                    <td>
                      {couponPaymentMethods.map((m_type, idx) => (
                        <span
                          className="badge badge-pill badge-primary m-1"
                          key={idx + 1}
                        >
                          {m_type?.paymentMethodName}
                        </span>
                      ))}
                    </td>
                    <td>{discountType}</td>
                    <td>{discountValue}</td>
                    <td>{validFrom}</td>
                    <td>{validTo}</td>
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
                      {isApplyWithSpecialCoupon ? (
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
                          onClick={() => updateHandler(coupon_id)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(deleteLoading && couponId === coupon_id) ? (
                          <Loader deleteLoading />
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
              )
            )}
          </tbody>
        )}
      </Table>

      {!!data?.data?.length && (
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
            totalPages={data?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default CouponTable;
