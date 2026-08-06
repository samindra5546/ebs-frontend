import get from 'lodash/get';
import { useContext, useMemo } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray, useWatch } from 'react-hook-form';
import { MdAdd, MdClose } from 'react-icons/md';

import { ThemeContext } from '@/context/ThemeContext';
import { CustomInput } from '@accounting/components/common/CommonInputFields';
import AccReactSelectInputController from '@accounting/components/common/FormController/AccReactSelectInputController';

export const ReportingCurrencyRepeater = ({
  control,
  name = 'reportingCurrencies',
  currencyOptions = [],
  baseCurrencyCode = '',
  errors,
  disabled = false
}) => {
  const { fields, append, remove } = useFieldArray({ control, name });

  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';
  const mutedVariant = isDark ? 'outline-dark' : 'outline-secondary';

  const rows = useWatch({ control, name }) ?? [];

  const optionsPerRow = useMemo(
    () =>
      fields.map((_, index) =>
        currencyOptions.map((option) => ({
          ...option,
          disabled:
            option?.disabled ||
            (!!baseCurrencyCode && option?.code === baseCurrencyCode) ||
            rows.some(
              (row, rowIndex) =>
                rowIndex !== index && !!row?.code && row.code === option?.code
            )
        }))
      ),
    [fields, currencyOptions, baseCurrencyCode, rows]
  );

  return (
    <div className="border rounded p-2 p-sm-3">
      {fields.length === 0 ? (
        <div
          className="text-muted text-center py-2"
          style={{ fontSize: '0.85rem' }}>
          No reporting currency added yet. Click “Add Currency” to add one.
        </div>
      ) : (
        <div
          className="d-none d-sm-flex text-muted text-uppercase mb-1 px-1 gap-2"
          style={{ fontSize: '0.72rem', letterSpacing: '0.03em' }}>
          <div className="flex-grow-1">Currency</div>
          <div style={{ width: '9rem' }}>
            Initial Rate {`per (${'\u0024'})`}
          </div>
          <div style={{ width: '2.7rem' }} />
        </div>
      )}

      {fields.map((field, index) => {
        const codeError = get(errors, `${name}.${index}.code`)?.message;
        const rateError = get(errors, `${name}.${index}.initialRate`)?.message;

        return (
          <div
            key={field.id}
            className="d-flex flex-column flex-sm-row gap-2 mb-2 align-items-start">
            <div className="flex-grow-1 w-100">
              <AccReactSelectInputController
                control={control}
                name={`${name}.${index}.code`}
                options={optionsPerRow[index] ?? currencyOptions}
                labelKey="displayLabel"
                valueKey="code"
                placeholder="Select currency"
                hideErrorMessage
                isClearable
                readOnly={disabled}
                optionMaxWidth="300px"
              />
              {codeError && <p className="text-danger m-0 fs-6">{codeError}</p>}
            </div>

            <div style={{ width: '9rem' }} className="flex-shrink-0">
              <CustomInput
                control={control}
                name={`${name}.${index}.initialRate`}
                type="number"
                placeholder="0.00"
                disabled={disabled}
                style={{ textAlign: 'right', minHeight: '2.7rem' }}
              />
              {rateError && <p className="text-danger m-0 fs-6">{rateError}</p>}
            </div>

            <Button
              type="button"
              variant={disabled ? mutedVariant : 'outline-danger'}
              className="d-inline-flex align-items-center justify-content-center flex-shrink-0 p-0"
              style={{
                width: '2.7rem',
                height: '2.7rem',
                cursor: disabled ? 'not-allowed' : 'pointer'
              }}
              title="Remove"
              disabled={disabled}
              onClick={() => remove(index)}>
              <MdClose size={18} />
            </Button>
          </div>
        );
      })}

      <Button
        type="button"
        variant={disabled ? mutedVariant : 'outline-danger'}
        size="sm"
        className="d-inline-flex align-items-center gap-1 mt-1"
        style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
        disabled={disabled}
        onClick={() => append({ code: '', initialRate: '' })}>
        <MdAdd size={18} /> Add Currency
      </Button>
    </div>
  );
};

export default ReportingCurrencyRepeater;
