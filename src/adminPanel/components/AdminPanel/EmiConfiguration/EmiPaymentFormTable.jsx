import React from 'react';
import { Table } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import EmiPaymentFormTableRows from './EmiPaymentFormTableRows';

export default function EmiPaymentFormTable({ control, watch, disabled }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'emiConfigurationDetails',
    keyName: 'id'
  });

  const formFields = watch('emiConfigurationDetails', fields);

  return (
    <Table className="form-table">
      <thead>
        <tr>
          <th style={{ width: '20%' }}>Month</th>
          <th style={{ width: '30%' }}>Bank Charge Rate</th>
          <th style={{ width: '30%' }}>Customer Charge Rate</th>
          <th style={{ width: '20%' }}>Eligible for Discount</th>
          <th className="w-25">
            <div>
              <button
                type="button"
                className="btn btn-success"
                onClick={() =>
                  append({
                    id: new Date().toISOString(),
                    month: '',
                    bankChargeRate: 0,
                    customerChargeRate: 0,
                    isEligibleForDiscount: false
                  })
                }
                disabled={disabled}>
                + Add
              </button>
            </div>
          </th>
        </tr>
      </thead>
      <tbody>
        {formFields?.map((item, index, arr) => (
          <EmiPaymentFormTableRows
            key={item?.id}
            index={index}
            control={control}
            remove={remove}
            disableDelete={arr?.length <= 1}
            disabled={disabled}
          />
        ))}
      </tbody>
    </Table>
  );
}
