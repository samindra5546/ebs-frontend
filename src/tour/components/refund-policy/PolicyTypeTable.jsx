import React from 'react';
import { Table } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import { PolicyTypeTableRows } from './PolicyTypeTableRows';

export const PolicyTypeTable = ({ control, errors, setValue, cleanErrors }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'policyMethods'
  });
  return (
    <Table responsive className="form-table">
      <thead>
        <tr>
          <th>
            Refund Policy Method <span className="text-danger ps-1">*</span>
          </th>
          <th>
            Refund Percentage <span className="text-danger ps-1">*</span>
          </th>
          <th>
            Prior Days <span className="text-danger ps-1">*</span>
          </th>
          <th>
            Max. Adjustment Days <span className="text-danger ps-1">*</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {fields?.map((item, index, arr) => {
          return (
            <PolicyTypeTableRows
              disableDelete={arr?.length <= 1}
              key={item?.id}
              index={index}
              control={control}
              remove={remove}
              errors={errors}
              append={append}
              setValue={setValue}
              cleanErrors={cleanErrors}
            />
          );
        })}
      </tbody>
    </Table>
  );
};
