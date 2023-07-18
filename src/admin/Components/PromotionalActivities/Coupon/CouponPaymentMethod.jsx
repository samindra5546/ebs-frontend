import { useQuery } from "@tanstack/react-query";
import React, { Fragment } from "react";
import { Controller } from "react-hook-form";

const CouponPaymentMethod = ({ index, control, remove, watch, setValue }) => {
  //.........getting  payment Method Type data.........//
  const { data: { data: paymentMethodTypeData = [] } = {} } = useQuery([
    "/api/PaymentMethod/DropdownForPaymentMethods",
  ]);

  //.........getting  payment Method Type details data.........//
  const { data: { data: paymentMethodTypeDetails = {} } = {} } = useQuery(
    [
      `/api/PaymentMethod/Get/${watch(
        `couponPaymentMethods.${index}.paymentMethodId`
      )}`,
    ],
    {
      cacheTime: 0,
      enabled: !!watch(`couponPaymentMethods.${index}.paymentMethodId`),

      onSuccess: ({ data }) => {
        setValue(`couponPaymentMethods.${index}.isCardType`, data?.isCard);
      },
    }
  );

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodCardInforData = [] } = {} } = useQuery(
    [
      `/api/PaymentMethodCardInformation/DropdownForPaymentMethods?paymentMethodId=${watch(
        `couponPaymentMethods.${index}.paymentMethodId`
      )}`,
    ],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard }
  );

  //.........getting brandType data.........//
  const { data: { data: brandType = [] } = {} } = useQuery(
    ["/api/CommonDropdown/DropdownForBrandTypes"],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard }
  );

  //.........getting cardType data.........//
  const { data: { data: cardType = [] } = {} } = useQuery(
    ["/api/CommonDropdown/DropdownForCardTypes"],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard }
  );

  return (
    <div className="border border-light rounded p-4">
      {/* Payment method input */}
      <div className="form-group mb-3 row">
        <label
          className="col-lg-4 col-form-label"
          htmlFor="val-payment-method-id"
        >
          Payment method
          <span className="text-danger">&nbsp;*</span>
        </label>

        <div className="col-lg-6">
          <Controller
            control={control}
            name={`couponPaymentMethods.${index}.paymentMethodId`}
            render={({ field, fieldState: { error } }) => (
              <>
                <select
                  className="form-select"
                  id="val-payment-method-id"
                  name="paymentMethodId"
                  {...field}
                  defaultValue={field.value}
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

                {error && <p className="text-danger m-0">{error?.message}</p>}
              </>
            )}
          />
        </div>
      </div>

      {!!paymentMethodTypeDetails?.isCard && (
        <Fragment>
          {/* Payment method card info input */}
          <div className="form-group mb-3 row">
            <label
              className="col-lg-4 col-form-label"
              htmlFor="val-payment-method-card-id"
            >
              Payment Card
              <span className="text-danger">&nbsp;*</span>
            </label>
            <div className="col-lg-6">
              <Controller
                control={control}
                name={`couponPaymentMethods.${index}.paymentMethodCardInformationId`}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <select
                      className="form-select"
                      id="val-payment-method-card-id"
                      name="paymentMethodCardInformationId"
                      {...field}
                      defaultValue={field.value}
                    >
                      <option value={""} hidden>
                        Select one
                      </option>
                      {paymentMethodCardInforData?.map(
                        ({ name = "", id = "" }) => (
                          <option value={id} key={id}>
                            {name}
                          </option>
                        )
                      )}
                    </select>

                    {error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                )}
              />
            </div>
          </div>
          {/* brand type input */}
          <div className="form-group mb-3 row">
            <label
              className="col-lg-4 col-form-label"
              htmlFor="val-brand-type-id"
            >
              Brand Type
              <span className="text-danger">&nbsp;*</span>
            </label>
            <div className="col-lg-6">
              <Controller
                control={control}
                name={`couponPaymentMethods.${index}.brandType`}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <select
                      className="form-select"
                      id="val-brand-type-id"
                      name="brandType"
                      {...field}
                      defaultValue={field.value}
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

                    {error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                )}
              />
            </div>
          </div>
          {/* card type input */}
          <div className="form-group mb-3 row">
            <label
              className="col-lg-4 col-form-label"
              htmlFor="val-card-type-id"
            >
              Card Type
              <span className="text-danger">&nbsp;*</span>
            </label>
            <div className="col-lg-6">
              <Controller
                control={control}
                name={`couponPaymentMethods.${index}.cardType`}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <select
                      className="form-select"
                      id="val-card-type-id"
                      name="cardType"
                      {...field}
                      defaultValue={field.value}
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

                    {error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                )}
              />
            </div>
          </div>
        </Fragment>
      )}

      {index !== 0 && (
        <div className="form-group row gap-2">
          <div className="col-lg-8 ms-auto d-flex gap-1">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => remove(index)}
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponPaymentMethod;
