import React from "react";
import ImageTableRows from "./image-table-rows.component";
import { Table } from "react-bootstrap";
import { useFieldArray } from "react-hook-form";

function ImageTable({ control, watch, setValue, image = [] }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "image",
  });
  return (
    <Table responsive className="form-table">
      <thead>
        <tr>
          <th>Select Image</th>
          <th>Title </th>
          <th>Position</th>
          <th
            style={{
              width: "5%",
            }}
          >
            <div>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => {
                  append({});
                }}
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
            <ImageTableRows
              disableDelete={arr?.length <= 1}
              key={item?.id}
              index={index}
              control={control}
              remove={remove}
              watch={watch}
              setValue={setValue}
              image={image}
              // paymentMethodTypeData={paymentMethodTypeData}
            />
          );
        })}
      </tbody>
    </Table>
  );
}

export default ImageTable;
