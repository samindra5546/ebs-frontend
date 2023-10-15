import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import flightAPI from "../../helpers/flightAPI";
import { deleteConfirmation } from "../../helpers/swalConfirmations";
import { handleOnErrorValidationMessage } from "../../helpers/validationMessageHandler";
import TablePagination from "../Common/TableComponents/TablePagination";
import Loader from "../SharedLayouts/Loader";
import TableEmptyMessage from "../SharedLayouts/TableEmptyMessage";
import { notifySuccess } from "../SharedLayouts/Toaster";
import { prettyDateTime } from "../../../utilities/dateFormatter";

const SpecialCouponTable = ({
  allCoupons,
  allCouponsLoading,
  page,
  size,
  couponUpdateHandler,
  refetch,
  reset,
  setSpecialCouponId: setSpecialCouponIdFromParent,
}) => {
  const [couponId, setCouponId] = useState("");

  // coupon Delete mutation
  const { mutate: couponDeleteMutate, isLoading: couponDeleteLoading } =
    useMutation(
      () => flightAPI.delete(`/api/SpecialCoupon/Delete/${couponId}`),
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
        onError: handleOnErrorValidationMessage,
      },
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
      {allCouponsLoading ? (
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
                Activation Start
              </th>
              <th scope="col" className="">
                Activation End
              </th>
              <th scope="col" className="">
                Maximum Use Limit
              </th>
              <th scope="col" className="">
                Coupon Allowed
              </th>
              <th scope="col" className="text-center" style={{ width: "7%" }}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {!allCoupons?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allCoupons?.data?.data?.map((item, idx) => {
                const {
                  code,
                  discountValue,
                  validFrom,
                  validTo,
                  maximumUseLimit,
                  id: coupon_id,
                  discountTypeName,
                  isAllowWithCoupon,
                  activationStart,
                  activationEnd,
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{code}</td>
                    <td>{discountTypeName}</td>
                    <td>{discountValue?.toLocaleString("en-IN")}</td>
                    <td>{prettyDateTime(validFrom, true)}</td>
                    <td>{prettyDateTime(validTo, true)}</td>
                    <td>{prettyDateTime(activationStart, true)}</td>
                    <td>{prettyDateTime(activationEnd, true)}</td>
                    <td>{maximumUseLimit}</td>
                    <td>
                      {isAllowWithCoupon ? (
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
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => couponUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {couponDeleteLoading && couponId === coupon_id ? (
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
              })
            )}
          </tbody>
        </Table>
      )}

      <TablePagination
        totalPages={allCoupons?.data?.totalPages}
        totalRecords={allCoupons?.data?.totalRecords}
      />
    </>
  );
};

export default SpecialCouponTable;
