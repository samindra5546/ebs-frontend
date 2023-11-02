import React, { Fragment } from "react";
import { Controller } from "react-hook-form";
import PhoneInput from "react-phone-input-2";

const PhoneNumberInputController = ({
  control = {},
  name = "",
  countryCodeKey = "countryCode",
}) => {
  return (
    <Controller
      control={control}
      name={name?.replace(/[^.]+$/, countryCodeKey)}
      defaultValue={""}
      render={({
        field: { value: countryCodeValue, onChange: countryCodeOnChange },
        fieldState: { error: countryCodeError },
      }) => (
        <Controller
          control={control}
          name={name}
          defaultValue={""}
          render={({
            field: { value: phoneNumberValue, onChange: phoneNumberOnChange },
            fieldState: { error: phoneNumberError },
          }) => (
            <Fragment>
              <PhoneInput
                inputClass="w-100"
                placeholder="Enter phone number"
                value={`${countryCodeValue}${phoneNumberValue}`}
                onChange={(value, data) => {
                  countryCodeOnChange(data?.dialCode);
                  phoneNumberOnChange(
                    value?.slice(data?.dialCode?.length || 0),
                  );
                }}
              />

              {!!countryCodeError && (
                <p className="text-danger m-0">
                  {countryCodeError?.message ?? "This field is required"}
                </p>
              )}
              {!!phoneNumberError && (
                <p className="text-danger m-0">
                  {phoneNumberError?.message ?? "This field is required"}
                </p>
              )}
            </Fragment>
          )}
        />
      )}
    />
  );
};

export default PhoneNumberInputController;
