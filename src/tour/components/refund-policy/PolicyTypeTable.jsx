import React from "react";
import { Table } from "react-bootstrap";
import { useFieldArray } from "react-hook-form";
import { PolicyTypeTableRows } from "./PolicyTypeTableRows";

export const PolicyTypeTable = ({
  register,
  errors,
  control,
  watch,
  setValue,
  policyTypes,
  reset
}) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "policyMethods",
  });

  return (
    <Table responsive className="form-table">
      <thead>
        <tr>
          <th>Refund Policy Method</th>
          <th>Refund Percentage</th>
          <th>Prior Days</th>
          <th>Max. Adjustment Days</th>
          <th
            style={{
              width: "5%",
            }}
          >
            <div>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => append({})}
              >
                + Add
              </button>
            </div>
          </th>
        </tr>
      </thead>
      <tbody>
        {fields?.map((item, index, arr) => {
          return (
            <PolicyTypeTableRows
              register={register}
              errors={errors}
              disableDelete={arr?.length <= 1}
              key={item?.id}
              index={index}
              control={control}
              remove={remove}
              watch={watch}
              setValue={setValue}
              policyTypes={policyTypes}
            />
          );
        })}
      </tbody>
    </Table>
  );
};
