import React, { useEffect } from 'react';
import { Controller } from 'react-hook-form';
import PhoneInput from 'react-phone-input-2';

const PhoneNumberInputController = ({
  control = {},
  name = '',
  defaultValue = '',
  defaultCountryCode = '+880',
  countryCodeKey = 'countryCode',
  hideErrorMessage = false,
  readOnly = false
}) => {
  return (
    <Controller
      control={control}
      name={name?.replace(/[^.]+$/, countryCodeKey)}
      defaultValue={defaultCountryCode}
      render={({
        field: { value: countryCodeValue, onChange: countryCodeOnChange },
        fieldState: { error: countryCodeError }
      }) => {
        useEffect(() => {
          if (!countryCodeValue) {
            countryCodeOnChange(defaultCountryCode);
          }
        }, [countryCodeValue]);

        return (
          <Controller
            control={control}
            name={name}
            defaultValue={defaultValue}
            render={({
              field: { value: phoneNumberValue, onChange: phoneNumberOnChange },
              fieldState: { error: phoneNumberError }
            }) => (
              <>
                <PhoneInput
                  disabled={readOnly}
                  countryCodeEditable={false}
                  preferredCountries={['bd']}
                  inputClass="w-100"
                  placeholder="Enter phone number"
                  value={`${countryCodeValue}${phoneNumberValue}`}
                  onChange={(value, data) => {
                    phoneNumberOnChange(
                      value?.slice(data?.dialCode?.length || 0)
                    );
                    if (countryCodeValue !== data?.dialCode) {
                      countryCodeOnChange('+' + data?.dialCode);
                    }
                  }}
                />

                {!hideErrorMessage && !!countryCodeError && (
                  <p className="text-danger m-0">
                    {countryCodeError?.message ?? 'Country code is required'}
                  </p>
                )}

                {!hideErrorMessage && !!phoneNumberError && (
                  <p className="text-danger m-0">
                    {phoneNumberError?.message ?? 'Phone number is required'}
                  </p>
                )}
              </>
            )}
          />
        );
      }}
    />
  );
};

export default PhoneNumberInputController;
