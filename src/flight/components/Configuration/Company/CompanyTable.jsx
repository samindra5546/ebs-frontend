import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import { deleteConfirmation } from "../../../helpers/swalConfirmations";
import { handleOnErrorValidationMessage } from "../../../helpers/validationMessageHandler";
import useFlightDelete from "../../../hooks/useFlightDelete";
import TablePagination from "../../Common/TableComponents/TablePagination";
import Loader from "../../SharedLayouts/Loader";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";

const CompanyTable = ({
  allcompanies,
  page,
  size,
  companyUpdateHandler,
  allCompaniesLoading,
  refetch,
  reset,
  setCompanyId: setCompanyIdFromParent,
}) => {
  const [companyId, setCompanyId] = useState("");

  // compnay Delete mutation
  const { mutate: companyDeleteMutate, isLoading: companyDeleteLoading } =
    useFlightDelete({
      endpoint: "/api/Company/Delete",
      onSuccess: (response) => {
        Swal.fire("Deleted!", `${response.data.message}`, "success");
        refetch();
        reset();
        setCompanyIdFromParent("");
      },
      onError: handleOnErrorValidationMessage,
    });

  const companyDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCompanyId(id);
          companyDeleteMutate(id);
        }
      });
    }
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col" className="w-25">
              Organization Name
            </th>
            <th scope="col" className="w-25">
              Company Name
            </th>
            <th scope="col" className="w-25">
              Phone
            </th>
            <th scope="col" className="w-25">
              Email
            </th>
            <th scope="col" className="w-25">
              Logo
            </th>

            <th scope="col" className="w-25">
              Address
            </th>

            {/* <th scope="col" className="">
                Status
              </th> */}
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>
        {allCompaniesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allcompanies?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allcompanies?.data?.data?.map((item, i) => {
                const { id, name, organizationName } = item;
                return (
                  <tr key={i}>
                    <th className="text-center">
                      {(page - 1) * size + (i + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{name}</td>
                    <td>{name}</td>
                    <td>{name}</td>
                    <td>{name}</td>
                    <td>{organizationName}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => companyUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {companyDeleteLoading && companyId === id ? (
                          <Loader companyDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              companyDeleteHandler(id);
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
        totalPages={allcompanies?.data?.totalPages}
        totalRecords={allcompanies?.data?.totalRecords}
      />
    </>
  );
};

export default CompanyTable;
