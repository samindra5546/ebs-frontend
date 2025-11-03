import React, { Fragment, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Table, Button, Form } from "react-bootstrap";
import { AiOutlinePlus, AiOutlineMinus } from "react-icons/ai";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import CommonInputFields from "../common/CommonInputFields";

// ✅ Validation schema
const schema = yup.object().shape({
  budgetCategory: yup.string().required("Budget Category is required"),
  glType: yup.string().required("GL Type is required"),
  parentGl: yup.string().required("Parent GL is required"),
  rows: yup.array().of(
    yup.object().shape({
      gls: yup
        .array()
        .of(yup.string().required("GL Name is required"))
        .min(1, "At least one GL Name is required"),
      budgetCode: yup.string().required("Budget Code is required"),
      budgetHead: yup.string().required("Budget Head Name is required"),
      active: yup.boolean(),
      remarks: yup.string().nullable(),
    })
  ),
});

export default function BudgetCostHeadForm() {
  const [rows, setRows] = useState([
    {
      id: Date.now(),
      gls: [""],
      budgetCode: "",
      budgetHead: "",
      active: true,
      remarks: "",
    },
  ]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { budgetCategory: "", glType: "", parentGl: "", rows },
  });

  const syncRows = (newRows) => {
    setRows(newRows);
    setValue("rows", newRows);
  };

  const handleAddMainRow = () => {
    syncRows([
      ...rows,
      {
        id: Date.now(),
        gls: [""],
        budgetCode: "",
        budgetHead: "",
        active: true,
        remarks: "",
      },
    ]);
  };

  const handleAddSubGl = (rowId) => {
    syncRows(
      rows.map((row) =>
        row.id === rowId ? { ...row, gls: [...row.gls, ""] } : row
      )
    );
  };

  const handleRemoveSubGl = (rowId, index) => {
    syncRows(
      rows.map((row) =>
        row.id === rowId
          ? { ...row, gls: row.gls.filter((_, i) => i !== index) }
          : row
      )
    );
  };

  const handleInputChange = (rowId, field, value) => {
    syncRows(
      rows.map((row) =>
        row.id === rowId ? { ...row, [field]: value } : row
      )
    );
  };

  const handleGlChange = (rowId, index, value) => {
    syncRows(
      rows.map((row) =>
        row.id === rowId
          ? {
              ...row,
              gls: row.gls.map((g, i) => (i === index ? value : g)),
            }
          : row
      )
    );
  };

  const onSubmit = (data) => {
    console.log("✅ Submitted Data:", data);
    alert("Form submitted successfully!");
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Budget Cost" motherMenu="Budget Management" />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Budget Cost</h4>
            </div>

            <Form onSubmit={handleSubmit(onSubmit)} className="p-4">
              {/* === Top Dropdown Fields === */}
              <div className="row mb-3">
                <div className="col-md-4">
                  <CommonInputFields
                    control={control}
                    name="budgetCategory"
                    label="Budget Category"
                    type="searchableDropdown"
                    options={[
                      { name: "Category A", id:  "A" },
                      { name: "Category B", id: "B" },
                    ]}
                    isInvalid={!!errors.budgetCategory}
                    errors={errors}
                  />
                </div>

                <div className="col-md-4">
                  <CommonInputFields
                    control={control}
                    name="glType"
                    label="GL Type"
                    type="searchableDropdown"
                    options={[
                      { name: "Type 1", id: "Type1" },
                      { name: "Type 2", id: "Type2" },
                    ]}
                    isInvalid={!!errors.glType}
                    errors={errors}
                  />
                </div>

                <div className="col-md-4">
                  <CommonInputFields
                    control={control}
                    name="parentGl"
                    label="Parent GL"
                    type="searchableDropdown"
                    options={[
                      { name: "GL 1", id: "GL1" },
                      { name: "GL 2", id: "GL2" },
                    ]}
                    isInvalid={!!errors.parentGl}
                    errors={errors}
                  />
                </div>
              </div>

              {/* === Table === */}
            <Table
            bordered
            responsive
            className="align-middle budget table-bordered"
            style={{ borderCollapse: "collapse" }}
            >
            <thead>
            <tr>
            <th style={{ border: "1px solid #000" }}>SL</th>
            <th style={{ border: "1px solid #000" }}>GL Name</th>
            <th style={{ border: "1px solid #000" }}>Budget Code</th>
            <th style={{ border: "1px solid #000" }}>Budget Head</th>
            <th style={{ border: "1px solid #000" }}>Status</th>
            <th style={{ border: "1px solid #000" }}>Remarks</th>
            <th style={{ border: "1px solid #000" }}>Action</th>
            </tr>
            </thead>

            <tbody>
            {rows.map((row, rowIndex) => {
            const baseError = errors?.rows?.[rowIndex];
            return (
            <React.Fragment key={row.id}>
            {row.gls.map((_, i) => (
            <tr key={i}>
            {i === 0 && (
            <>
                <td rowSpan={row.gls.length}>{rowIndex + 1}</td>

                {/* === GL Name (First Row) === */}
                <td>
                <CommonInputFields
                    control={control}
                    name={`rows[${rowIndex}].gls[${i}]`}
                    type="text"
                    isInvalid={!!baseError?.gls?.[i]?.message}
                    hideLabel
                />
                {baseError?.gls?.[i]?.message && (
                    <small className="text-danger">
                    {baseError.gls[i].message}
                    </small>
                )}
                </td>

                {/* === Budget Code === */}
                <td rowSpan={row.gls.length}>
                <CommonInputFields
                    control={control}
                    name={`rows[${rowIndex}].budgetCode`}
                    type="text"
                    isInvalid={!!baseError?.budgetCode}
                    hideLabel
                />
                {baseError?.budgetCode?.message && (
                    <small className="text-danger">
                    {baseError.budgetCode.message}
                    </small>
                )}
                </td>

                {/* === Budget Head === */}
                <td rowSpan={row.gls.length}>
                <CommonInputFields
                    control={control}
                    name={`rows[${rowIndex}].budgetHead`}
                    type="text"
                    isInvalid={!!baseError?.budgetHead}
                    hideLabel
                />
                {baseError?.budgetHead?.message && (
                    <small className="text-danger">
                    {baseError.budgetHead.message}
                    </small>
                )}
                </td>

                {/* === Status Checkbox === */}
                <td rowSpan={row.gls.length} className="text-center">
                <CommonInputFields
                    control={control}
                    name={`rows[${rowIndex}].active`}
                    type="checkbox"
                    hideLabel
                />
                </td>

                {/* === Remarks === */}
                <td rowSpan={row.gls.length}>
                <CommonInputFields
                    control={control}
                    name={`rows[${rowIndex}].remarks`}
                    type="text"
                    hideLabel
                />
                </td>

                {/* === Action Icons === */}
                <td rowSpan={row.gls.length} className="text-center">
                <AiOutlinePlus
                    size={22}
                    className="text-success me-2"
                    style={{ cursor: "pointer" }}
                    title="Add GL Row"
                    onClick={() => handleAddSubGl(row.id)}
                />
                {row.gls.length > 1 && (
                    <AiOutlineMinus
                    size={22}
                    className="text-danger"
                    style={{ cursor: "pointer" }}
                    title="Remove Last GL Row"
                    onClick={() =>
                        handleRemoveSubGl(row.id, row.gls.length - 1)
                    }
                    />
                )}
                </td>
            </>
            )}

            {/* === Sub GL rows (only GL Name field) === */}
            {i !== 0 && (
            <>
                <td>
                <CommonInputFields
                    control={control}
                    name={`rows[${rowIndex}].gls[${i}]`}
                    type="text"
                    isInvalid={!!baseError?.gls?.[i]?.message}
                    hideLabel
                />
                {baseError?.gls?.[i]?.message && (
                    <small className="text-danger">
                    {baseError.gls[i].message}
                    </small>
                )}
                </td>
            </>
            )}
            </tr>
            ))}
            </React.Fragment>
            );
            })}
            </tbody>
            </Table>



              {/* === Buttons === */}
              <div className="d-flex justify-content-between mt-3">
                <Button variant="outline-primary" onClick={handleAddMainRow}>
                  + Add New Row
                </Button>
                <div>
                  <Button
                    variant="secondary"
                    className="mx-2"
                    type="button"
                    onClick={() => {
                      reset({
                        budgetCategory: "",
                        glType: "",
                        parentGl: "",
                        rows: [
                          {
                            id: Date.now(),
                            gls: [""],
                            budgetCode: "",
                            budgetHead: "",
                            active: true,
                            remarks: "",
                          },
                        ],
                      });
                      setRows([
                        {
                          id: Date.now(),
                          gls: [""],
                          budgetCode: "",
                          budgetHead: "",
                          active: true,
                          remarks: "",
                        },
                      ]);
                    }}
                  >
                    Reset
                  </Button>
                  <Button variant="success" type="submit">
                    Save
                  </Button>
                </div>
              </div>
            </Form>
          </div>
        </div>
      </div>
    </Fragment>
  );
}
