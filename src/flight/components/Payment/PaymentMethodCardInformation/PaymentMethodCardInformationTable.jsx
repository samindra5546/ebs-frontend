import React, { Fragment, useState } from "react";
import { Table } from "react-bootstrap";

import Swal from "sweetalert2";
import {
  defaultConfirmation,
  deleteConfirmation,
} from "../../../helpers/swalConfirmations";
import TablePagination from "../../Common/TableComponents/TablePagination";
import Loader from "../../SharedLayouts/Loader";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import useFlightDelete from "../../../hooks/useFlightDelete";
import useFlightUpdate from "../../../hooks/useFlightUpdate";

const PaymentMethodCardInformationTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  setCardInfoId: setCardInfoIdFromParent,
}) => {
  const [paymentMethodCardInfoId, setPaymentMethodCardInfoId] = useState("");

  // PaymentMethodCardInformation Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useFlightDelete({
    endpoint: "/api/PaymentMethodCardInformation/Delete",
    onSuccess: () => {
      Swal.fire("Deleted!", "Entry has been deleted.", "success");
      refetch();
      setPaymentMethodCardInfoId("");
    },
  });
  // PaymentMethodCardInformation default mutation
  const { mutate: defaultMutate } = useFlightUpdate({
    endpoint: `/api/PaymentMethodCardInformation/updateIsDefaultProperty?id=${paymentMethodCardInfoId}`,
    onSuccess: () => {
      Swal.fire("Default!", "Entry has been default.", "success");
      refetch();
      setPaymentMethodCardInfoId("");
    },
  });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPaymentMethodCardInfoId(id);
          deleteMutate(id);
        }
      });
    }
  };
  const defaultHandler = (id) => {
    if (id) {
      defaultConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPaymentMethodCardInfoId(id);
          defaultMutate();
        }
      });
    }
  };

  return (
    <Fragment>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col">Name</th>
            <th scope="col">Bank Method Name</th>
            <th scope="col">Channel</th>
            <th scope="col">Card Channel</th>
            <th scope="col">Brand Type</th>
            <th scope="col">Card Type</th>
            <th scope="col">Default</th>
            <th scope="col">Status</th>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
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
                  id = "",
                  name = "",
                  paymentMethodBankInformationName = "",
                  channel = "",
                  cardChannel = "",
                  brandType = "",
                  cardType = "",
                  isDefault = false,
                  isActive = false,
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{paymentMethodBankInformationName}</td>
                    <td>{channel}</td>
                    <td>{cardChannel}</td>
                    <td>{brandType}</td>
                    <td>{cardType}</td>

                    <td>
                      {isDefault ? (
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
                          disabled={Boolean(isDefault)}
                          onClick={() => defaultHandler(id)}
                          className="btn btn-warning shadow btn-xs sharp me-1"
                          title="Set as Default"
                        >
                          <i className="fa-solid fa-gear"></i>
                        </button>
                        <button
                          onClick={() => setCardInfoIdFromParent(id)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {deleteLoading && paymentMethodCardInfoId === id ? (
                          <Loader deleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              deleteHandler(id);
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
    </Fragment>
  );
};

export default PaymentMethodCardInformationTable;
