import React from "react";
import { useForm } from "react-hook-form";
import SelectInputController from "../../../../flight/components/Common/FormComponents/SelectInputController";
import SimpleFormBuilder from "../../../../flight/components/Common/FormComponents/SimpleFormBuilder";
import SwitchInputController from "../../../../flight/components/Common/FormComponents/SwitchInputController";
import TextAreaInputController from "../../../../flight/components/Common/FormComponents/TextAreaInputController";
import CustomTable from "../../../../flight/components/Common/TableComponents/CustomTable";
import PageTitle from "../../../../flight/components/SharedLayouts/PageTitle";

const dummyData = [
  {
    id: 1,
    supplier: "Supplier A",
    remarks: "Lorem ipsum dolor sit amet",
    status: "Pending",
  },
  {
    id: 2,
    supplier: "Supplier B",
    remarks: "Consectetur adipiscing elit",
    status: "Approved",
  },
  {
    id: 3,
    supplier: "Supplier C",
    remarks:
      "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua",
    status: "Rejected",
  },
  {
    id: 4,
    supplier: "Supplier D",
    remarks: "Ut enim ad minim veniam",
    status: "Pending",
  },
  {
    id: 5,
    supplier: "Supplier E",
    remarks: "Quis nostrud exercitation ullamco laboris",
    status: "Approved",
  },
];

const SupplierMapping = () => {
  const { control } = useForm();

  const formInputs = [
    {
      name: "supplier",
      controller: SelectInputController,
    },
    {
      name: "remarks",
      controller: TextAreaInputController,
    },
    {
      name: "status",
      controller: SwitchInputController,
      inputProps: {
        activeText: "Active",
      },
    },
  ];

  const tableColumns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => index + 1,
    },
    {
      field: "supplier",
    },
    {
      field: "remarks",
    },
    {
      field: "status",
    },
    {
      field: "action",
      headerName: "Action",
      headerClasses: "text-center sticky-col-right",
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

  return (
    <div>
      <PageTitle activeMenu="Supplier Mapping" motherMenu="Configuration" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Add Supplier Mapping</h4>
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
          <h4 className="card-title">Supplier Mapping List</h4>
        </div>
        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={dummyData}
            // tableLoading={allOrganizationsLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default SupplierMapping;
