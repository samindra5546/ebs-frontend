import React, { Fragment, useState } from "react";
import { Table } from "react-bootstrap";

import Swal from "sweetalert2";
import { deleteConfirmation } from "../../../helpers/swalConfirmations";
import TablePagination from "../../Common/TableComponents/TablePagination";
import Loader from "../../SharedLayouts/Loader";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import useFlightDelete from "../../../hooks/useFlightDelete";

const PaymentMethodBankInformationTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  setBankInfoId,
}) => {
  const [paymentMethodBankInfoId, setPaymentMethodBankInfoId] = useState("");

  // PaymentMethodBankInformation Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useFlightDelete({
    endpoint: "/api/PaymentMethodBankInformation/Delete",
    onSuccess: () => {
      Swal.fire("Deleted!", "Entry has been deleted.", "success");
      refetch();
      setPaymentMethodBankInfoId("");
    },
  });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPaymentMethodBankInfoId(id);
          deleteMutate(id);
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
            <th scope="col">Method Name</th>
            <th scope="col">Priority</th>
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
                  paymentMethodName = "",
                  priority = "",
                  isActive = false,
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{paymentMethodName}</td>
                    <td>{priority}</td>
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
                          onClick={() => setBankInfoId(id)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {deleteLoading && paymentMethodBankInfoId === id ? (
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

export default PaymentMethodBankInformationTable;
