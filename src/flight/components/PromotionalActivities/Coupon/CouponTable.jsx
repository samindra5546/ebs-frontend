import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import flightAPI from "../../../helpers/flightAPI";
import { deleteConfirmation } from "../../../helpers/swalConfirmations";
import { handleOnErrorValidationMessage } from "../../../helpers/validationMessageHandler";
import TablePagination from "../../Common/TableComponents/TablePagination";
import Loader from "../../SharedLayouts/Loader";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import { prettyDateTime } from "../../../../utilities/dateFormatter";

const CouponTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  setCouponId: setCouponIdFromParent,
}) => {
  const [couponId, setCouponId] = useState("");

  // coupon Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useMutation(
    () => flightAPI.delete(`/api/Coupon/Delete/${couponId}`),
    {
      onSuccess: () => {
        Swal.fire("Deleted!", "Entry has been deleted.", "success");
        refetch();
      },
      onError: handleOnErrorValidationMessage,
    },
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
      <Table
        responsive
        className="primary-table-bordered table-bordered table-container"
      >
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
              Flight Type Name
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
              Status
            </th>

            <th
              scope="col"
              className="text-center sticky-col-right"
              style={{ width: "7%" }}
            >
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
              data?.data?.map((item, idx) => {
                const {
                  code,
                  id: coupon_id,
                  discountType,
                  discountValue,
                  couponPaymentMethods,
                  isActive,
                  validFrom,
                  validTo,
                  activationStart,
                  activationEnd,
                  flightTypeName,
                } = item;

                return (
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
                    <td>{discountType === "F" ? "Flat" : "Percentage"}</td>
                    <td>{discountValue?.toLocaleString("en-IN")}</td>
                    <td>{flightTypeName}</td>
                    <td>{prettyDateTime(validFrom, true)}</td>
                    <td>{prettyDateTime(validTo, true)}</td>
                    <td>{prettyDateTime(activationStart, true)}</td>
                    <td>{prettyDateTime(activationEnd, true)}</td>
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
                    <td className="sticky-col-right">
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => setCouponIdFromParent(coupon_id)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {deleteLoading && couponId === coupon_id ? (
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
                );
              })
            )}
          </tbody>
        )}
      </Table>

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </>
  );
};

export default CouponTable;
