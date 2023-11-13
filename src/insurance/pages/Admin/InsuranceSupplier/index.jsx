import { useQuery } from "@tanstack/react-query";
import React from "react";
import { useForm } from "react-hook-form";
import SelectInputController from "../../../../flight/components/Common/FormComponents/SelectInputController";
import SimpleFormBuilder from "../../../../flight/components/Common/FormComponents/SimpleFormBuilder";
import TextAreaInputController from "../../../../flight/components/Common/FormComponents/TextAreaInputController";
import CustomTable from "../../../../flight/components/Common/TableComponents/CustomTable";
import TablePagination from "../../../../flight/components/Common/TableComponents/TablePagination";
import PageTitle from "../../../../flight/components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../../flight/hooks/useUrlPagination";

const InsuranceSupplier = () => {
  const { page, size } = useUrlPagination();
  const { control } = useForm();

  //#region Insurance Supplier Mutations
  const { data: { data: commonSuppliers = [] } = {} } = useQuery([
    "/api/CommonSupplier/DropdownForSuppliers",
  ]);

  const formInputs = [
    {
      name: "commonSupplierId",
      label: "Common Supplier",
      controller: SelectInputController,
      inputProps: {
        options: commonSuppliers,
      },
    },
    {
      name: "remarks",
      controller: TextAreaInputController,
    },
  ];
  //#endregion

  //#region Insurance Supplier Queries
  const {
    data: { data: allInsuranceSupplier = {} } = {},
    isLoading: allInsuranceSupplierLoading,
  } = useQuery([
    `/api/InsuranceSupplier/GetAll?PageNumber=${page}&PageSize=${size}`,
  ]);

  const tableColumns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => index + 1,
    },
    {
      field: "commonSupplierName",
      headerName: "Supplier Name",
    },
    {
      field: "remarks",
    },
    {
      field: "actions",
      headerClasses: "text-center sticky-col-right w-10",
      bodyClasses: "text-center sticky-col-right",
      renderCell: () => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-warning shadow btn-xs sharp me-1"
              title="Edit"
            >
              <i className="fas fa-edit"></i>
            </button>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              title="Delete"
            >
              <i className="fas fa-trash"></i>
            </button>
          </div>
        );
      },
    },
  ];
  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Insurance Supplier" motherMenu="Configuration" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Add Insurance Supplier</h4>
        </div>
        <div className="card-body">
          <SimpleFormBuilder
            isSingleList
            control={control}
            formInputs={formInputs}
            onFormSubmit={console.log}
          />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Insurance Supplier List</h4>
        </div>
        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={allInsuranceSupplier?.data}
            tableLoading={allInsuranceSupplierLoading}
          />

          <TablePagination
            totalPages={allInsuranceSupplier?.totalPages}
            totalRecords={allInsuranceSupplier?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default InsuranceSupplier;
