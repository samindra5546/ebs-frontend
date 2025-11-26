import React from "react";
import {
  Button
} from 'react-bootstrap';
import {
  useForm,
  useFieldArray
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {  MdRemoveCircle , MdDelete, MdAddCircle } from 'react-icons/md';
import * as Yup from "yup";
import useGET from "../../hooks/use-get.hook";
import CommonInputFields from "../common/CommonInputFields";
import { API } from "../../api/endpoints";


// ---------------------------------------------
// VALIDATION SCHEMA
// ---------------------------------------------
const schema = Yup.object().shape({
  rows: Yup.array().of(
    Yup.object().shape({
      budgetHeadId: Yup.number()
        .typeError("Budget Head is required")
        .required("Budget Head is required"),

      mappings: Yup.array()
        .of(
          Yup.object().shape({
            chartOfAccountId: Yup.number()
              .typeError("Chart of Account is required")
              .required("Chart of Account is required"),
            remarks: Yup.string().nullable()
          })
        )
        .min(1, "At least 1 mapping is required")
    })
  )
});


// ======================================================================
// MAIN COMPONENT
// ======================================================================
export default function BudgetGLMappingForm({
  defaultBudgetHeadIdParam = null,
  editData = null,
  onSubmitHandler
}) {


  const {data: {data: budgetHeadOptions = [] }={}} = useGET(API.BUDGET_HEAD_DROPDOWN);
  const { data: coaResp } = useGET(`${API.GET_CHART_OF_ACCOUNTS}?allowedTransaction=A&getAll=true&isActive=true`);
  const coaOptions = coaResp?.data?.map((c) => ({ id: c?.id, name: c?.accountNo && c?.accName ? `${c.accountNo} - ${c.accName}` : c?.accName || c?.accountNo || 'Unknown', ...c })) ?? [];

  // ---------------------------------------------
  // DEFAULT VALUES
  // ---------------------------------------------
  const defaultValues = {
    rows: editData
      ? editData.map(item => ({
          budgetHeadId: item.budgetHeadId,
          mappings: item.mappings
        }))
      : [
          {
            budgetHeadId: defaultBudgetHeadIdParam || "",
            mappings: [{ chartOfAccountId: "" }]
          }
        ]
  };

  // ---------------------------------------------
  // FORM HOOK
  // ---------------------------------------------
  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "rows"
  });

  const rows = watch("rows");

  // ---------------------------------------------
  // ADD NEW BUDGET HEAD ROW
  // ---------------------------------------------
  const addRow = () => {
    append({
      budgetHeadId: "",
      mappings: [{ chartOfAccountId: "", remarks: "" }]
    });
  };

  // ---------------------------------------------
  // REMOVE BUDGET HEAD ROW
  // ---------------------------------------------
  const removeRow = (rowIndex) => remove(rowIndex);

  // ---------------------------------------------
  // ADD NEW MAPPING (COA) INSIDE A ROW
  // ---------------------------------------------
  const addMapping = (rowIndex) => {
    const updated = [...rows];
    updated[rowIndex].mappings.push({
      chartOfAccountId: "",
      remarks: ""
    });
    setValue("rows", updated);
  };

  // ---------------------------------------------
  // REMOVE MAPPING INSIDE A ROW
  // ---------------------------------------------
  const removeMapping = (rowIndex, mapIndex) => {
    const updated = [...rows];
    updated[rowIndex].mappings.splice(mapIndex, 1);
    setValue("rows", updated);
  };

  // ---------------------------------------------
  // FINAL PAYLOAD TRANSFORMATION
  // ---------------------------------------------
  const submit = (data) => {
    const payload = {
      addedItems: data.rows.flatMap(r =>
        r.mappings.map(m => ({
          budgetHeadId: Number(r.budgetHeadId),
          chartOfAccountId: Number(m.chartOfAccountId),
          remarks: m.remarks || ""
        }))
      ),
      deletedItems: [] // you can fill this in edit mode
    };

    onSubmitHandler(payload);
  };

  // ======================================================================
  // RENDER
  // ======================================================================
  return (<div className="row">
    <div className="col-lg-12">
      <div className="card p-4">
    <form onSubmit={handleSubmit(submit)}>
      <table className="table table-bordered">
        <thead>
          <tr className="bg-primary text-white">
            <th style={{ width: "15%" }}>Budget Head</th>
            <th style={{ width: "20%" }}>Chart Of Account</th>
            
            <th style={{ width: "10%" }}>Actions</th>

            {/* GLOBAL ADD BUDGET HEAD ROW */}
            <th style={{ width: "5%" }}>
              <button
                type="button"
                onClick={addRow}
                className="btn btn-success btn-sm"
              >
                + Row
              </button>
            </th>
          </tr>
        </thead>

        <tbody>
  {fields.map((row, rowIndex) => (
    <React.Fragment key={row.id}>
      
      {/* Chart of Account Rows */}
      {rows[rowIndex].mappings.map((map, mapIndex) => (
        <tr key={`${rowIndex}-${mapIndex}`}>

          {/* --- BUDGET HEAD (only in first row but spanning all mappings) --- */}
          {mapIndex === 0 && (
            <td
              rowSpan={rows[rowIndex].mappings.length}
              style={{ verticalAlign: "middle" }}
            >
              <CommonInputFields
                type="searchableDropdown"
                options={budgetHeadOptions}
                name={`rows.${rowIndex}.budgetHeadId`}
                control={control}
                noBottomMargin
                optionMaxWidth="400px"
              />
            </td>
          )}

          {/* --- CHART OF ACCOUNT --- */}
          <td>
            <CommonInputFields
              type="searchableDropdown"
              options={coaOptions}
              name={`rows.${rowIndex}.mappings.${mapIndex}.chartOfAccountId`}
              control={control}
              noBottomMargin
              optionMaxWidth="400px"
            />
          </td>

          {/* --- Remove COA Mapping --- */}
          <td className="text-center">
            <Button
              onClick={() => removeMapping(rowIndex, mapIndex)}
              style={{ padding: 0 }}
              variant="none">
              <MdRemoveCircle
                style={{ fontSize: '25px', color: 'red' }}
              />
            </Button>
          </td>

          {/* --- Remove Entire Budget Row --- */}
          {mapIndex === 0 && (
            <td
              rowSpan={rows[rowIndex].mappings.length}
              className="align-middle text-center"
            >
            <Button
              onClick={() => addMapping(rowIndex)}
              style={{ padding: 0 }}
              variant="none">
              <MdAddCircle
                style={{ fontSize: '25px', color: 'green' }}
              />
            </Button>
              <button
                type="button"
                className="btn btn-danger btn-sm ms-2"
                style={{padding: "0 4px"}}
                onClick={() => removeRow(rowIndex)}
              >
                <MdDelete style={{ fontSize: "16px", color: "white" }} />
              </button>
              
            </td>
          )}
        </tr>
      ))}

      {/* --- Add Mapping Button --- */}

      {/* --- Separator Row --- */}
      <tr>
        <td colSpan="4" style={{ borderTop: "2px solid #dcdcdc" }}></td>
      </tr>
      
    </React.Fragment>
  ))}
</tbody>

      </table>

      <button type="submit" className="btn btn-primary mt-3">
        Submit
      </button>
    </form>
    </div>
    </div>
    </div>
  );
}
