import React from 'react';
import { Table } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import PaymentTableRows from './PaymentTableRows';

const PaymentTable = ({ control, paymentMethodTypeData = [] }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'couponPaymentMethods',
    exact: true
  });

  return (
    <Table className="form-table">
      <thead>
        <tr>
          <th className="w-50">Payment method </th>
          <th className="w-50">Bank Bin&apos;s</th>
          <th className="w-25">
            <div>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => append({})}>
                + Add
              </button>
            </div>
          </th>
        </tr>
      </thead>
      <tbody>
        {fields?.map((item, index, arr) => (
          <PaymentTableRows
            key={item?.id}
            index={index}
            control={control}
            remove={remove}
            disableDelete={arr?.length <= 1}
            paymentMethodTypeData={paymentMethodTypeData}
          />
        ))}
      </tbody>
    </Table>
  );
};

export default PaymentTable;
