import { useQuery } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { Controller, useFormState } from "react-hook-form";
import Select from "react-select";

const PaymentTableRows = ({
  index,
  disableDelete = true,
  control,
  remove,
  watch,
  setValue,
  paymentMethodTypeData = [],
}) => {
  const { errors } = useFormState({
    control,
  });
  const couponErrors =
    errors?.couponPaymentMethods?.[index]?.couponBankBinInfos ?? {};

  //.........getting  payment Method Type details data.........//
  const { data: { data: paymentMethodTypeDetails = {} } = {} } = useQuery(
    [
      `/api/PaymentMethod/Get/${watch(
        `couponPaymentMethods.${index}.paymentMethodId`,
      )}`,
    ],
    {
      enabled: !!watch(`couponPaymentMethods.${index}.paymentMethodId`),
    },
  );

  useEffect(() => {
    console.log(index);
    if (paymentMethodTypeDetails?.id) {
      setValue(
        `couponPaymentMethods.${index}.isCardType`,
        paymentMethodTypeDetails?.isBank,
      );
      if (!paymentMethodTypeDetails?.isBank) {
        setValue(`couponPaymentMethods.${index}.couponBankBinInfos`, []);
      }
    }
  }, [paymentMethodTypeDetails]);

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodBankInfo = [] } = {} } = useQuery(
    ["/api/CommonDropdown/DropdownForBankBinInfo"],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isBank },
  );

  return (
    <>
      <tr key={index}>
        {/* Payment Method */}
        <td>
          <Controller
            control={control}
            name={`couponPaymentMethods.${index}.paymentMethodId`}
            render={({ field, fieldState: { error } }) => (
              <>
                <select
                  className={`form-select ${
                    error?.message ? "border-danger" : ""
                  }`}
                  id="val-payment-method-id"
                  {...field}
                >
                  <option value={""} hidden>
                    Select one
                  </option>
                  {paymentMethodTypeData?.map(({ name = "", id = "" }) => (
                    <option value={id} key={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </>
            )}
          />
        </td>
        {/* Paymenrt Bank info */}
        <td>
          <Controller
            control={control}
            defaultValue={[]}
            name={`couponPaymentMethods.${index}.couponBankBinInfos`}
            render={({ field, fieldState: { error } }) => (
              <>
                <Select
                  isMulti
                  menuShouldScrollIntoView
                  inputId={field?.name}
                  options={paymentMethodBankInfo}
                  getOptionLabel={(option) => option?.name}
                  getOptionValue={(option) => option?.id}
                  classNamePrefix="select"
                  placeholder="Select one or more"
                  {...field}
                  isDisabled={!paymentMethodTypeDetails?.isBank}
                />
              </>
            )}
          />
        </td>

        <td className="text-center">
          <button
            className="btn btn-danger"
            disabled={disableDelete}
            onClick={() => remove(index)}
          >
            <i className="fa fa-trash"></i>
          </button>
        </td>
      </tr>

      {couponErrors.message && (
        <td colSpan={2} className="text-center text-danger">
          <span className="fw-normal text-danger">&nbsp;*</span>
          {couponErrors?.message ?? couponErrors?.message}
        </td>
      )}
    </>
  );
};

export default PaymentTableRows;
