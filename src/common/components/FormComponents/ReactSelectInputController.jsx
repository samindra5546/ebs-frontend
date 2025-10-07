import { Controller } from 'react-hook-form';
import ReactSelectInput from '../CustomInputComponents/ReactSelectInput';

const ReactSelectInputController = ({
  control = {},
  name = '',
  options = [],
  readOnly = false,
  isMulti = false,
  isLoading = false,
  defaultValue = isMulti ? [] : '',
  hideErrorMessage = false,
  labelKey = 'name',
  valueKey = 'id',
  isClearable = false,
  showLabelForSlug = false
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange, name }, fieldState: { error } }) => {
        return (
          <>
            <ReactSelectInput
              id={`input-${name}`}
              isMulti={isMulti}
              isClearable={isClearable}
              isLoading={isLoading}
              labelKey={labelKey}
              readOnly={readOnly}
              valueKey={valueKey}
              options={options}
              onChange={onChange}
              value={value}
              showLabelForSlug={showLabelForSlug}
            />

            {!hideErrorMessage && error && (
              <p className="text-danger m-0">
                {error?.message ?? 'This field is required'}
              </p>
            )}
          </>
        );
      }}
    />
  );
};

export default ReactSelectInputController;
