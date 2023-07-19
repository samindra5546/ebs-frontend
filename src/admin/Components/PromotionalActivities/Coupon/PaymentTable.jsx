import { useQuery } from "@tanstack/react-query";
import React from "react";
import { Table } from "react-bootstrap";
import { useFieldArray } from "react-hook-form";
import PaymentTableRows from "./PaymentTableRows";

const PaymentTable = ({ control, watch, setValue }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "couponPaymentMethods",
  });

  //.........getting  payment Method Type data.........//
  const { data: { data: paymentMethodTypeData = [] } = {} } = useQuery([
    "/api/PaymentMethod/DropdownForPaymentMethods",
  ]);

  return (
    <Table responsive className="form-table">
      <thead>
        <tr>
          <th>Payment method </th>
          <th>Payment method </th>
          <th>Brand Type</th>
          <th>Card Type</th>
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
        {fields?.map((item, index) => {
          return (
            <PaymentTableRows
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
