import React, { Fragment } from "react";
import {
  Button
} from 'react-bootstrap';
import {
  useForm,
  useFieldArray
} from "react-hook-form";
import { useLocation } from "react-router-dom";
import { yupResolver } from "@hookform/resolvers/yup";
import {  MdRemoveCircle , MdDelete, MdAddCircle } from 'react-icons/md';
import * as Yup from "yup";
import useGET from "../../hooks/use-get.hook";
import usePost from "../../hooks/use-post.hook";
import CommonInputFields from "../common/CommonInputFields";
import { API } from "../../api/endpoints";
import { useParams } from "react-router-dom";
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";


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
          })
        )
        .min(1, "At least 1 mapping is required")
    })
  )
});


const {
  BUDGET_HEAD_TXT,
  BUDGET_HEAD_GL_MAPPINGS,
} = BREADCRUMB_TEXT.config;

// ======================================================================
// MAIN COMPONENT
// ======================================================================
export default function BudgetGLMappingForm() {

  const { budgetHeadId } = useParams();

  const onSuccess = (message) => {
    notifySuccess(message);
    // closebtn();
    // refetch();
    // handleReset();
  };


  const { mutate, isLoading } = usePost(API.ADD_BUDGET_GL_MAPPING, onSuccess);

  const { data: {data: editData ={}}={}} = useGET(
    `${API.BUDGET_GL_MAPPINGS_BY_BUDGET_HEAD}`,
    {budgetHeadId},
    !!budgetHeadId
  );
  const {data: {data: budgetHeadResp = [] }={}} = useGET(API.BUDGET_HEAD_DROPDOWN);
  const budgetHeadOptions = budgetHeadResp?.map((b) => {
    const code = b?.code?.trim();
    return {
      id: b?.id,
      name: code ? `${code}-${b.name}` : b.name
    };
  }) ?? [];
  const { data: coaResp } = useGET(`${API.GET_CHART_OF_ACCOUNTS}?allowedTransaction=A&getAll=true&isActive=true`);
  const coaOptions = coaResp?.data?.map((c) => ({ id: c?.id, name: c?.accountNo && c?.accName ? `${c.accountNo} - ${c.accName}` : c?.accName || c?.accountNo || 'Unknown', ...c })) ?? [];

  // ---------------------------------------------
  // DEFAULT VALUES
  // ---------------------------------------------
  const defaultValues = {
    rows: budgetHeadId
      ? [
          {
            budgetHeadId: editData.budgetHeadId,
            mappings: editData.glList
          }
        ]
      : [
          {
            budgetHeadId: "",
            mappings: [{ chartOfAccountId: "" }]
          }
        ],
    deletedItems: [] 
  };
  // ---------------------------------------------
  // FORM HOOK
  // ---------------------------------------------
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    watch
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues
  });

  React.useEffect(() => {
    if (editData && editData.budgetHeadId) {
      reset({
        rows: [
          {
            budgetHeadId: editData.budgetHeadId,
            mappings: editData.glList?.map(item => ({
              id: item.id,  
              chartOfAccountId: item.chartOfAccountId,
            })) || []
          }
        ],
        deletedItems: []
      });
    }
  }, [editData, reset]);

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
      mappings: [{ chartOfAccountId: "" }]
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
    });
    setValue("rows", updated);
  };




  // ---------------------------------------------
  // REMOVE MAPPING INSIDE A ROW
  // ---------------------------------------------
  const removeMapping = (rowIndex, mapIndex) => {
    const updated = [...rows];
    const item = updated[rowIndex].mappings[mapIndex];

    // Only track deletion if item had an ID (means it’s from backend)
    if (item?.id) {
      const deleted = watch("deletedItems") || [];
      setValue("deletedItems", [
        ...deleted,
        {
          id: item.id,
          budgetHeadId: Number(updated[rowIndex].budgetHeadId),
          chartOfAccountId: Number(item.chartOfAccountId),
        }
      ]);
    }

    updated[rowIndex].mappings.splice(mapIndex, 1);
    setValue("rows", updated);
  };

  // ---------------------------------------------
  // FINAL PAYLOAD TRANSFORMATION
  // ---------------------------------------------
  const submit = (data) => {
    const addedItems = data.rows.flatMap(row =>
      row.mappings
        .filter(m => !m.id) // new mappings only
        .map(m => ({
          budgetHeadId: Number(row.budgetHeadId),
          chartOfAccountId: Number(m.chartOfAccountId),
        }))
    );

    const finalPayload = {
      addedItems,
      deletedItems: data.deletedItems?.map(item => ({
        id: item.id,
        budgetHeadId: Number(item.budgetHeadId),
        chartOfAccountId: Number(item.chartOfAccountId),
      }))
    };
     console.log("final payload-->", finalPayload);
    mutate(finalPayload);
  };

    const location = useLocation();
    const callbackRoute = location.state?.route;

  // ======================================================================
  // RENDER
  // ======================================================================
  return (<Fragment>
      <PageTitle
        activeMenu={BUDGET_HEAD_GL_MAPPINGS}
        motherMenu={BUDGET_HEAD_TXT}
        pageContent={BUDGET_HEAD_TXT}
        isBack={!!callbackRoute}
      />

    <div className="row">
    <div className="col-lg-12">
      <div className="card p-4">
    <form onSubmit={handleSubmit(submit)}>
            <table className="table table-bordered">
                <thead>
                <tr className="bg-primary text-white">
                    <th style={{ width: "20%" }}>Budget Head</th>
                    <th style={{ width: "20%" }}>Chart Of Account</th>
                    
                    <th style={{ width: "2%" }}>Actions</th>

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
            {rows[rowIndex].mappings?.map((map, mapIndex) => (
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
                    {!budgetHeadId &&<button
                        type="button"
                        className="btn btn-danger btn-sm ms-2"
                        style={{padding: "0 4px"}}
                        onClick={() => removeRow(rowIndex)}
                    >
                        <MdDelete style={{ fontSize: "16px", color: "white" }} />
                    </button>}
                    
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
    </Fragment>
  );
}
