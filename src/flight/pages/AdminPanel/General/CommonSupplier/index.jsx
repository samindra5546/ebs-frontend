import React from "react";
import { useForm } from "react-hook-form";
import PhoneNumberInputController from "../../../../components/Common/FormComponents/PhoneNumberInputController";
import ReactSelectInputController from "../../../../components/Common/FormComponents/ReactSelectInputController";
import SelectInputController from "../../../../components/Common/FormComponents/SelectInputController";
import SimpleFormBuilder from "../../../../components/Common/FormComponents/SimpleFormBuilder";
import SwitchInputController from "../../../../components/Common/FormComponents/SwitchInputController";
import CustomTable from "../../../../components/Common/TableComponents/CustomTable";
import TablePagination from "../../../../components/Common/TableComponents/TablePagination";
import TableSearchBar from "../../../../components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../../../components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../../hooks/useUrlPagination";

const CommonSupplier = () => {
  const { page, size } = useUrlPagination();
  const { control } = useForm();

  const formInputs = [
    {
      name: "supplierCode",
      required: true,
    },
    {
      name: "supplierName",
      required: true,
    },
    {
      name: "contactPerson",
    },
    {
      name: "phoneNumber",
      controller: PhoneNumberInputController,
    },
    {
      name: "emailAddress",
      inputProps: {
        type: "email",
      },
    },
    {
      name: "address",
    },
    {
      name: "country",
      controller: ReactSelectInputController,
    },
    {
      name: "type",
      controller: SelectInputController,
    },
    {
      name: "serviceRecieved",
    },
    {
      name: "remarks",
    },
    {
      name: "status",
      controller: SwitchInputController,
    },
  ];

  const tableColumns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "supplierCode",
    },
    {
      field: "supplierName",
    },
    {
      field: "contactPerson",
    },
    {
      field: "phone",
    },
    {
      field: "emailAddress",
    },
    {
      field: "address",
    },
    {
      field: "country",
    },
    {
      field: "type",
    },
    {
      field: "status",
    },
    {
      field: "action",
      headerName: "Action",
      headerClasses: "w-5 text-center",
      renderCell: () => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            {/* <button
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
            )} */}
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageTitle activeMenu="Common Supplier" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Add Common Supplier</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <SimpleFormBuilder
                  control={control}
                  formInputs={formInputs}
                  onFormSubmit={console.log}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Common Supplier List</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <CustomTable
                columns={tableColumns}
                data={[]}
                // tableLoading={allOrganizationsLoading}
              />

              <TablePagination
              // totalPages={allOrganizations?.data?.totalPages}
              // totalRecords={allOrganizations?.data?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommonSupplier;
