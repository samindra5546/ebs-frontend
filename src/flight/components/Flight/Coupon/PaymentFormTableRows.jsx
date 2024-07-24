import { useQuery } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import ReactSelectInput from '../../../../common/components/CustomInputComponents/ReactSelectInput';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';

const PaymentFormTableRows = ({
  index,
  disableDelete = true,
  control,
  remove,
  paymentMethodTypeData = []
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

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodBankInfo = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForBankBinInfo'
  ]);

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

        <Controller
          control={control}
          defaultValue={''}
          name={`couponPaymentMethods.${index}.isBank`}
          render={({ field: { onChange } }) => {
            useEffect(() => {
              if (paymentMethodTypeDetails?.id) {
                onChange(paymentMethodTypeDetails?.isBank || false);
              }
            }, [paymentMethodTypeDetails?.id]);
          }}
        />
      </td>
      {/* Paymenrt Bank info */}
      <td className="align-top">
        <Controller
          control={control}
          // defaultValue={[]}
          name={`couponPaymentMethods.${index}.couponBankBinInfos`}
          render={({
            field: { name, value = [], onChange },
            fieldState: { error }
          }) => {
            useEffect(() => {
              if (
                paymentMethodTypeDetails?.id &&
                !paymentMethodTypeDetails?.isBank
              ) {
                onChange([]);
              }
            }, [paymentMethodTypeDetails?.id]);

            return (
              <>
                <ReactSelectInput
                  isMulti
                  id={name}
                  options={paymentMethodBankInfo}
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
            );
          }}
        />
      </td>

      <td className="text-center">
        <button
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
