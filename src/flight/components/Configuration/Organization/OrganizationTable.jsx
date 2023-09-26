import React, { useState } from "react";
import { Table } from "react-bootstrap";
import { deleteConfirmation } from "../../../helpers/swalConfirmations";
import useFlightDelete from "../../../hooks/useFlightDelete";
import TablePagination from "../../Common/TableComponents/TablePagination";
import Loader from "../../SharedLayouts/Loader";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";

const OrganizationTable = ({
  allOrganizations,
  page,
  size,
  organizationUpdateHandler,
  allOrganizationsLoading,
  refetch,
  reset,
  setOrganizationId,
}) => {
  const [orgId, setOrgId] = useState("");

  // organization Delete mutation
  const { mutate: orgDeleteMutate, isLoading: orgDeleteLoading } =
    useFlightDelete({
      endpoint: "/api/Organization/Delete",
      onSuccess: () => {
        refetch();
        reset();
        setOrganizationId("");
      },
    });

  const orgDeleteHandler = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    setOrgId(id);
    orgDeleteMutate(id);
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col" className="w-50">
              Orgnization Name
            </th>
            {/* <th scope="col" className="">
                Status
              </th> */}
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>

        {allOrganizationsLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allOrganizations?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allOrganizations?.data?.data?.map((item, i) => {
                const { name, id } = item;
                return (
                  <tr key={i}>
                    <th className="text-center">
                      {(page - 1) * size + (i + 1)}
                    </th>
                    <td>{name}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => organizationUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {orgDeleteLoading && orgId === id ? (
                          <Loader orgDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              orgDeleteHandler(id);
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
        totalPages={allOrganizations?.data?.totalPages}
        totalRecords={allOrganizations?.data?.totalRecords}
      />
    </>
  );
};

export default OrganizationTable;
