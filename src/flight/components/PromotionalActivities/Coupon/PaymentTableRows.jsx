import { useQuery } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { Controller } from "react-hook-form";

const PaymentTableRows = ({
  index,
  disableDelete = true,
  control,
  remove,
  watch,
  setValue,
  paymentMethodTypeData = [],
}) => {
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
        setValue(
          `couponPaymentMethods.${index}.paymentMethodCardInformationId`,
          "",
        );
        setValue(
          `couponPaymentMethods.${index}.paymentMethodBankInformationId`,
          "",
        );
      }
    }
  }, [paymentMethodTypeDetails]);

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodBankInfo = [] } = {} } = useQuery(
    [
      "/api/PaymentMethodBankInformation/DropdownForPaymentMethodBankInformation",
    ],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isBank },
  );

  //.........getting  card information data.........//
  const { data: { data: paymentMethodCardInfo = [] } = {} } = useQuery(
    [
      `/api/PaymentMethodCardInformation/DropdownForPaymentCardInfo/${watch(
        `couponPaymentMethods.${index}.paymentMethodBankInformationId`,
      )}`,
    ],
    {
      cacheTime: 0,
      enabled: !!watch(
        `couponPaymentMethods.${index}.paymentMethodBankInformationId`,
      ),
      onSettled: ({ data = [] } = {}) => {
        if (
          !data?.find(
            (e) =>
              e?.id?.toString() ===
              watch(
                `couponPaymentMethods.${index}.paymentMethodCardInformationId`,
              )?.toString(),
          )
        ) {
          setValue(
            `couponPaymentMethods.${index}.paymentMethodCardInformationId`,
            "",
          );
        }
      },
    },
  );

  return (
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
          name={`couponPaymentMethods.${index}.paymentMethodBankInformationId`}
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <>
              <select
                className={`form-select ${
                  error?.message ? "border-danger" : ""
                }`}
                id="val-payment-method-card-id"
                disabled={!paymentMethodTypeDetails?.isBank}
                value={value ?? ""}
                onChange={onChange}
              >
                <option value={""} hidden>
                  Select one
                </option>
                {paymentMethodBankInfo?.map(({ name = "", id = "" }) => (
                  <option value={id} key={id}>
                    {name}
                  </option>
                ))}
              </select>
            </>
          )}
        />
      </td>
      {/* Payment card info  */}
      <td>
        <Controller
          control={control}
          name={`couponPaymentMethods.${index}.paymentMethodCardInformationId`}
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <>
              <select
                className={`form-select ${
                  error?.message ? "border-danger" : ""
                }`}
                id="val-payment-method-card-id"
                disabled={!paymentMethodTypeDetails?.isBank}
                value={value ?? ""}
                onChange={onChange}
              >
                <option value={""} hidden>
                  Select one
                </option>
                {paymentMethodCardInfo?.map(({ name = "", id = "" }) => (
                  <option value={id} key={id}>
                    {name}
                  </option>
                ))}
              </select>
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
  );
};

export default PaymentTableRows;
