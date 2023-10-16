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
        paymentMethodTypeDetails?.isCard,
      );
      if (!paymentMethodTypeDetails?.isCard) {
        setValue(
          `couponPaymentMethods.${index}.paymentMethodCardInformationId`,
          null,
        );
        setValue(`couponPaymentMethods.${index}.brandType`, null);
        setValue(`couponPaymentMethods.${index}.cardType`, null);
      }
    }
  }, [paymentMethodTypeDetails]);

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodCardInforData = [] } = {} } = useQuery(
    [
      `/api/PaymentMethodCardInformation/DropdownForPaymentMethods?paymentMethodId=${watch(
        `couponPaymentMethods.${index}.paymentMethodId`,
      )}`,
    ],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard },
  );

  //.........getting brandType data.........//
  const { data: { data: brandType = [] } = {} } = useQuery(
    ["/api/CommonDropdown/DropdownForBrandTypes"],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard },
  );

  //.........getting cardType data.........//
  const { data: { data: cardType = [] } = {} } = useQuery(
    ["/api/CommonDropdown/DropdownForCardTypes"],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard },
  );
  return (
    <tr key={index}>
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
                name="paymentMethodId"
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
      <td>
        <Controller
          control={control}
          name={`couponPaymentMethods.${index}.paymentMethodCardInformationId`}
          render={({ field, fieldState: { error } }) => (
            <>
              <select
                className={`form-select ${
                  error?.message ? "border-danger" : ""
                }`}
                id="val-payment-method-card-id"
                disabled={!paymentMethodTypeDetails?.isCard}
                name="paymentMethodCardInformationId"
                {...field}
              >
                <option value={""} hidden>
                  Select one
                </option>
                {paymentMethodCardInforData?.map(({ name = "", id = "" }) => (
                  <option value={id} key={id}>
                    {name}
                  </option>
                ))}
              </select>
            </>
          )}
        />
      </td>
      <td>
        <Controller
          control={control}
          name={`couponPaymentMethods.${index}.brandType`}
          render={({ field, fieldState: { error } }) => (
            <>
              <select
                className={`form-select ${
                  error?.message ? "border-danger" : ""
                }`}
                disabled={!paymentMethodTypeDetails?.isCard}
                id="val-brand-type-id"
                name="brandType"
                {...field}
              >
                <option value={""} hidden>
                  Select one
                </option>
                {brandType?.map(({ name = "", id = "" }) => (
                  <option value={id} key={id}>
                    {name}
                  </option>
                ))}
              </select>
            </>
          )}
        />
      </td>
      <td>
        <Controller
          control={control}
          name={`couponPaymentMethods.${index}.cardType`}
          render={({ field, fieldState: { error } }) => (
            <>
              <select
                className={`form-select ${
                  error?.message ? "border-danger" : ""
                }`}
                disabled={!paymentMethodTypeDetails?.isCard}
                id="val-card-type-id"
                name="cardType"
                {...field}
              >
                <option value={""} hidden>
                  Select one
                </option>
                {cardType?.map(({ name = "", id = "" }) => (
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
