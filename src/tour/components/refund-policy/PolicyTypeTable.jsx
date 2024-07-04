import React, { useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { useFieldArray, useWatch } from 'react-hook-form';
import { PolicyTypeTableRows } from './PolicyTypeTableRows';
import { useGetQuery } from '../../../shared/api/Mutations';

export const PolicyTypeTable = ({ control, errors, setValue, cleanErrors }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'policyMethods'
  });

  const selectedPolicyMethods = useWatch({
    control,
    name: `policyMethods`,
    defaultValue: 0,
    disabled: false
  });

  useEffect(() => {
    if (Array.isArray(selectedPolicyMethods)) {
      const selectedPolicyTypes = new Set();

      selectedPolicyMethods.forEach((method) => {
        if (method?.policyTypeId !== 0) {
          selectedPolicyTypes.add(parseInt(method?.policyTypeId));
        }
      });

      setPolicyTypes((prev) => {
        if (Array.isArray(prev)) {
          return prev.map((policyType) => {
            if (policyType?.id === 2) {
              return policyType;
            } else {
              return selectedPolicyTypes.has(policyType?.id)
                ? { ...policyType, disabled: true }
                : { ...policyType, disabled: false };
            }
          });
        }
      });
    }
  }, [selectedPolicyMethods]);

  const [policyTypes, setPolicyTypes] = useState([]);
  const { data } = useGetQuery(['policyTypes'], '/refundPolicies/policyTypes');
  useEffect(() => {
    if (Array.isArray(data)) {
      const dataWithDisableStatus = data.map((policyType) => ({
        ...policyType,
        disabled: false
      }));
      setPolicyTypes(dataWithDisableStatus);
    }
  }, [data]);

  return (
    <Table responsive className="form-table mt-5">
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
              policyTypes={policyTypes}
            />
          );
        })}
      </tbody>
    </Table>
  );
};
