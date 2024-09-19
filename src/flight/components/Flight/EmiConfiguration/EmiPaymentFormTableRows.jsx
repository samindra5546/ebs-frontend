import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useWatch } from 'react-hook-form';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';

export default function EmiPaymentFormTableRows({
  index,
  disableDelete = true,
  control,
  remove,
  paymentMethodTypeData = [],
}) {
  const paymentMethodId = useWatch({
    control,
    name: `emiConfigurationDetails.${index}.paymentMethodId`
  });

  //.........getting  payment Method Type details data.........//
  const { data: { data: paymentMethodTypeDetails = {} } = {} } = useQuery(
    [`/api/common/PaymentMethodGetById/${paymentMethodId}`],
    {
      cacheTime: 0,
      enabled: !!paymentMethodId
    }
  );

  const months = [
    { name: "January", id: 1 },
    { name: "February", id: 2 },
    { name: "March", id: 3 },
    { name: "April", id: 4 },
    { name: "May", id: 5 },
    { name: "June", id: 6 },
    { name: "July", id: 7 },
    { name: "August", id: 8 },
    { name: "September", id: 9 },
    { name: "October", id: 10 },
    { name: "November", id: 11 },
    { name: "December", id: 12 }
  ];
  

  return (
    <tr>
      {/* Payment Method */}
      <td className="align-top">
      <TextInputController control={control} name={`emiConfigurationDetails.${index}.month`} type='number'/>
      </td>
     
      {/* Payment Method */}
      <td className="align-top">
        <TextInputController control={control} name={`emiConfigurationDetails.${index}.bankChargeRate`} type='number'/>
      </td>

      {/* Paymenrt Bank info */}
      <td className="align-top">
        <TextInputController control={control} name={`emiConfigurationDetails.${index}.applicableChargeRate`} type='number'/>
      </td>

      <td className="text-center">
        <button
          type="button"
          className="btn btn-danger"
          disabled={disableDelete}
          onClick={() => remove(index)}>
          <i className="fa fa-trash"></i>
        </button>
      </td>
    </tr>
  );
}
