import React from 'react';
import CheckBoxInputController from '../../../../common/components/FormComponents/CheckBoxInputController';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';

export default function EmiPaymentFormTableRows({
  index,
  disableDelete = true,
  control,
  remove
}) {
  return (
    <tr>
      <td className="align-top">
        <TextInputController
          control={control}
          name={`emiConfigurationDetails.${index}.month`}
          type="number"
        />
      </td>

      <td className="align-top">
        <TextInputController
          control={control}
          name={`emiConfigurationDetails.${index}.bankChargeRate`}
          type="number"
        />
      </td>

      <td className="align-top">
        <TextInputController
          control={control}
          name={`emiConfigurationDetails.${index}.customerChargeRate`}
          type="number"
        />
      </td>

      <td className="align-top">
        <CheckBoxInputController
          control={control}
          activeText="Is eligible for discount?"
          name={`emiConfigurationDetails.${index}.isEligibleForDiscount`}
          defaultValue={false}
        />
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
