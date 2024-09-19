import React from 'react';
import { Table } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import EmiPaymentFormTableRows from './EmiPaymentFormTableRows';

export default function EmiPaymentFormTable ({
  control,
  watch,
  paymentMethodTypeData = [],
  paymentMethodBankBinInfo = []
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'emiConfigurationDetails',
    keyName: 'fieldId'
  });

  const formFields = watch('emiConfigurationDetails', fields);

  return (
    <Table className="form-table">
      <thead>
        <tr>
          <th style={{width: '33.33%'}}>Month</th>
          <th style={{width: '33.33%'}}>Bank Charge</th>
          <th style={{width: '33.33%'}}>Applicable Charge</th>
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
        {formFields?.map((item, index, arr) => (
          <EmiPaymentFormTableRows
            key={item.emiConfigurationId + index}
            index={index}
            control={control}
            remove={remove}
            disableDelete={arr?.length <= 1}
            paymentMethodTypeData={paymentMethodTypeData}
            paymentMethodBankBinInfo={paymentMethodBankBinInfo}
          />
        ))}
      </tbody>
    </Table>
  );
}
