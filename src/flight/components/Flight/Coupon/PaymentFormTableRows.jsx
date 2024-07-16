import { useQuery } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { Controller, useFormState, useWatch } from 'react-hook-form';
import ReactSelectInput from '../../../../common/components/CustomInputComponents/ReactSelectInput';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';

const PaymentFormTableRows = ({
  index,
  disableDelete = true,
  control,
  remove,
  paymentMethodTypeData = []
}) => {
  const { errors } = useFormState({
    control
  });

  const paymentMethodId = useWatch({
    control,
    name: `couponPaymentMethods.${index}.paymentMethodId`
  });

  const couponErrors =
    errors?.couponPaymentMethods?.[index]?.couponBankBinInfos ?? {};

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
    <>
      <tr>
        {/* Payment Method */}
        <td>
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
                  onChange(paymentMethodTypeDetails?.isBank ?? false);
                }
              }, [paymentMethodTypeDetails?.id]);
            }}
          />
        </td>
        {/* Paymenrt Bank info */}
        <td>
          <Controller
            control={control}
            // defaultValue={[]}
            name={`couponPaymentMethods.${index}.couponBankBinInfos`}
            render={({ field: { name, value = [], onChange } }) => {
              useEffect(() => {
                if (
                  paymentMethodTypeDetails?.id &&
                  !paymentMethodTypeDetails?.isBank
                ) {
                  onChange([]);
                }
              }, [paymentMethodTypeDetails?.id]);

              return (
                <ReactSelectInput
                  isMulti
                  id={name}
                  options={paymentMethodBankInfo}
                  readOnly={!paymentMethodTypeDetails?.isBank}
                  value={value}
                  onChange={onChange}
                />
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

      {couponErrors?.message && (
        <tr>
          <td colSpan={3} className="text-center text-danger">
            <span className="fw-normal text-danger">&nbsp;*</span>
            {couponErrors?.message}
          </td>
        </tr>
      )}
    </>
  );
};

export default PaymentFormTableRows;
