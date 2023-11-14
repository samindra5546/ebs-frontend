import React, { useState } from "react";
import { deleteConfirmation } from "../../../../helpers/swalConfirmations";
import useFlightDelete from "../../../../hooks/useFlightDelete";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import CustomTable from "../../../Common/TableComponents/CustomTable";
import TablePagination from "../../../Common/TableComponents/TablePagination";
import Loader from "../../../SharedLayouts/Loader";

const OrganizationTable = ({
  allOrganizations,
  allOrganizationsLoading,
  refetch,
  reset,
  setOrganizationId,
}) => {
  const [orgId, setOrgId] = useState("");
  const { page, size } = useUrlPagination();

  const columns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "name",
      headerName: "Orgnization Name",
    },
    {
      field: "action",
      headerName: "Action",
      headerClasses: "w-5 text-center",
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              onClick={() => setOrganizationId(row?.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
            >
              <i className="fas fa-pencil-alt"></i>
            </button>
            {orgDeleteLoading && orgId === row?.id ? (
              <Loader orgDeleteLoading />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  orgDeleteHandler(row?.id);
                }}
              >
                <i className="fa fa-trash"></i>
              </button>
            )}
          </div>
        );
      },
    },
  ];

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
      <CustomTable
        columns={columns}
        data={allOrganizations?.data?.data ?? []}
        tableLoading={allOrganizationsLoading}
      />

      <TablePagination
        totalPages={allOrganizations?.data?.totalPages}
        totalRecords={allOrganizations?.data?.totalRecords}
      />
    </>
  );
};

export default OrganizationTable;
