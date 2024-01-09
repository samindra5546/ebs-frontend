import { useQuery } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { Controller, useFormState, useWatch } from 'react-hook-form';
import Select from 'react-select';

const PaymentTableRows = ({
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
    [`/api/PaymentMethod/Get/${paymentMethodId}`],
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
          <Controller
            control={control}
            defaultValue={''}
            name={`couponPaymentMethods.${index}.paymentMethodId`}
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <select
                key={value}
                className={`form-select ${
                  error?.message ? 'border-danger' : ''
                }`}
                id="val-payment-method-id"
                value={value}
                onChange={onChange}>
                <option value={''} hidden>
                  Select one
                </option>
                {paymentMethodTypeData?.map(({ name = '', id = '' }) => (
                  <option value={id} key={id}>
                    {name}
                  </option>
                ))}
              </select>
            )}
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

              return <></>;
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
                <Select
                  key={value}
                  isMulti
                  menuShouldScrollIntoView
                  inputId={name}
                  options={paymentMethodBankInfo}
                  getOptionLabel={(option) => option?.name}
                  getOptionValue={(option) => option?.id}
                  classNamePrefix="select"
                  placeholder="Select one or more"
                  isDisabled={!paymentMethodTypeDetails?.isBank}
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

export default PaymentTableRows;
