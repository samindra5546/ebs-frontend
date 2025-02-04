import { useQuery } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import ReactSelectInput from '../../../../common/components/CustomInputComponents/ReactSelectInput';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';

const PaymentFormTableRows = ({
  index,
  item,
  disableDelete = true,
  control,
  remove,
  paymentMethodTypeData = [],
  paymentMethodBankBinInfo = [],
  setValue
}) => {
  const paymentMethodId = useWatch({
    control,
    name: `couponPaymentMethods.${index}.paymentMethodId`
  });

  //.........getting  payment Method Type details data.........//
  const { data: { data: paymentMethodTypeDetails = {} } = {} } = useQuery(
    [`/api/common/PaymentMethodGetById/${paymentMethodId}`],
    {
      cacheTime: 0,
      enabled: !!paymentMethodId
    }
  );

  useEffect(() => {
    setValue(`couponPaymentMethods.${index}.paymentMethodId`, paymentMethodId);
    setValue(
      `couponPaymentMethods.${index}.couponBankBinInfos`,
      item?.couponBankBinInfos
    );
  }, [paymentMethodId, index]);

  useEffect(() => {
    if (paymentMethodTypeDetails?.id) {
      setValue(
        `couponPaymentMethods.${index}.isBank`,
        paymentMethodTypeDetails?.isBank || false
      );
    }
    if (paymentMethodTypeDetails?.id && !paymentMethodTypeDetails?.isBank) {
      setValue(`couponPaymentMethods.${index}.couponBankBinInfos`, []);
    }
  }, [paymentMethodTypeDetails?.id, control, index]);

  return (
    <tr>
      {/* Payment Method */}
      <td className="align-top">
        <ReactSelectInputController
          control={control}
          defaultValue={''}
          options={paymentMethodTypeData}
          name={`couponPaymentMethods.${index}.paymentMethodId`}
        />
      </td>

      {/* Payment Bank Info */}
      <td className="align-top">
        <Controller
          control={control}
          name={`couponPaymentMethods.${index}.couponBankBinInfos`}
          render={({
            field: { name, value = [], onChange },
            fieldState: { error }
          }) => (
            <>
              <ReactSelectInput
                isMulti
                id={name}
                options={paymentMethodBankBinInfo}
                readOnly={!paymentMethodTypeDetails?.isBank}
                value={value}
                onChange={onChange}
              />
              {error && (
                <p className="text-danger m-0">
                  {error?.message ?? 'This field is required'}
                </p>
              )}
            </>
          )}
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
};

export default PaymentFormTableRows;
