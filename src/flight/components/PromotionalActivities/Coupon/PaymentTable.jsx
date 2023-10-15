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
    <Table responsive className="form-table">
      <thead>
        <tr>
          <th>Payment method </th>
          <th>Payment bank </th>
          <th>Payment card </th>
          {/* <th>Brand Type</th>
          <th>Card Type</th> */}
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
