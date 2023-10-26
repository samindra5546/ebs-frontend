import React from "react";
import { Table } from "react-bootstrap";
import { useFieldArray } from "react-hook-form";
import PaymentTableRows from "./PaymentTableRows";

const PaymentTable = ({
  control,
  watch,
  setValue,
  paymentMethodTypeData = [],
}) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "couponPaymentMethods",
  });

  return (
    <Table className="form-table">
      <thead>
        <tr>
          <th className="w-50">Payment method </th>
          <th className="w-50">Bank Bin's</th>
          <th className="w-25">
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
            <PaymentTableRows
              disableDelete={arr?.length <= 1}
              key={item?.id}
              index={index}
              control={control}
              remove={remove}
              watch={watch}
              setValue={setValue}
              paymentMethodTypeData={paymentMethodTypeData}
            />
          );
        })}
      </tbody>
    </Table>
  );
};

export default PaymentTable;
