// --- third-party packages ---
import React, { useMemo } from 'react';
import { Controller } from 'react-hook-form';
import CreatableSelect from 'react-select/creatable';

// --- other modules ---
import { CustomFieldLayout } from '@accounting/components/common/CommonInputFields';

const selectStyles = {
  control: (base, state) => ({
    ...base,
    boxShadow: state.isFocused ? 'none' : base.boxShadow,
    borderColor: state.isFocused ? 'var(--focus-highlight)' : base.borderColor
  }),
  menu: (base) => ({ ...base, zIndex: 9999 })
};

const AssetNameSelect = ({
  control,
  errors,
  name,
  label,
  required,
  names = [],
  isLoading = false,
  readOnly = false,
  placeholder = ''
}) => {
  const options = useMemo(
    () => names.map((assetName) => ({ value: assetName, label: assetName })),
    [names]
  );

  return (
    <CustomFieldLayout
      label={label}
      required={required}
      errors={errors}
      name={name}
      floatingLabel>
      <Controller
        control={control}
        name={name}
        render={({ field: { value, onChange } }) => (
          <CreatableSelect
            inputId={name}
            classNamePrefix="select"
            styles={selectStyles}
            options={options}
            value={value ? { value, label: value } : null}
            onChange={(option) => onChange(option?.value ?? '')}
            onCreateOption={(input) => onChange(input.trim())}
            formatCreateLabel={(input) => `Use "${input}"`}
            isValidNewOption={(input) =>
              !!input.trim() &&
              !options.some(
                (o) => o.label.toLowerCase() === input.trim().toLowerCase()
              )
            }
            isClearable
            isDisabled={readOnly}
            isLoading={isLoading}
            placeholder={placeholder}
            menuPortalTarget={document?.body}
          />
        )}
      />
    </CustomFieldLayout>
  );
};

export default AssetNameSelect;
