import get from 'lodash/get';
import { useContext, useEffect, useMemo, useRef } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray, useWatch } from 'react-hook-form';
import { MdAdd, MdClose } from 'react-icons/md';

import { ThemeContext } from '@/context/ThemeContext';
import { CustomInput } from '@accounting/components/common/CommonInputFields';
import AccReactSelectInputController from '@accounting/components/common/FormController/AccReactSelectInputController';

// Two rate columns now, so each is narrower than the single one it replaced.
const RATE_COL_WIDTH = '8rem';

// Both rate fields on a row, in payload order. Named once so the pin effect's
// change-detection and the IATA mirror can't fall out of step with the inputs.
const RATE_FIELDS = ['initialBankRate', 'initialIATARate'];

export const ReportingCurrencyRepeater = ({
  control,
  // From the same useForm as `control`. The IATA mirror writes per FIELD rather
  // than replace()-ing the array, because replace() remounts every row and would
  // steal focus while the user is typing.
  setValue,
  name = 'reportingCurrencies',
  currencyOptions = [],
  baseCurrencyCode = '',
  // Company-level "Has IATA Rate" switch. Off means the two rates are the same
  // figure, so the IATA column mirrors Bank and is locked; on means they are
  // independently entered.
  hasIATARate = false,
  errors,
  disabled = false
}) => {
  const { fields, append, remove, replace } = useFieldArray({ control, name });

  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';
  const mutedVariant = isDark ? 'outline-dark' : 'outline-secondary';

  const rows = useWatch({ control, name }) ?? [];

  // Whichever code this block last pinned as the base row. Needed because the
  // base row is OWNED by the Base Currency dropdown: when that changes or is
  // cleared, the row it put here has to go with it, and the outgoing code is
  // no longer readable from props by then.
  const pinnedBaseRef = useRef(null);

  // Every company reports in its own base currency, so the base currency is
  // ALWAYS the first reporting currency - added automatically the moment one
  // is picked, and neither removable nor changeable from this block. Only its
  // rate is entered here, which is why reportingCurrencies can never come
  // back empty while a base currency is selected.
  useEffect(() => {
    const current = rows ?? [];
    const previousBase = pinnedBaseRef.current;

    // Base changed or was cleared - drop the row this block auto-added for
    // the outgoing one. Leaving it behind would silently turn it into an
    // ordinary reporting currency the user never asked for.
    const withoutPrevious =
      previousBase && previousBase !== baseCurrencyCode
        ? current.filter((row) => row?.code !== previousBase)
        : current;

    let desired = withoutPrevious;

    if (baseCurrencyCode) {
      // Carry the rate over if the user had already added this currency as an
      // ordinary reporting row before making it the base - retyping it would
      // be a pointless loss of input.
      const existing = withoutPrevious.find(
        (row) => row?.code === baseCurrencyCode
      );

      desired = [
        {
          code: baseCurrencyCode,
          initialBankRate: existing?.initialBankRate ?? '',
          initialIATARate: existing?.initialIATARate ?? ''
        },
        ...withoutPrevious.filter((row) => row?.code !== baseCurrencyCode)
      ];
    }

    pinnedBaseRef.current = baseCurrencyCode || null;

    // rows changes on every rate keystroke, so bail out unless something
    // actually differs - replace() remounts every row and would steal focus
    // mid-typing.
    const isUnchanged =
      current.length === desired.length &&
      desired.every(
        (row, index) =>
          row.code === current[index]?.code &&
          RATE_FIELDS.every(
            (rateField) =>
              String(row[rateField] ?? '') ===
              String(current[index]?.[rateField] ?? '')
          )
      );

    if (!isUnchanged) replace(desired);
  }, [baseCurrencyCode, rows, replace]);

  // With no separate IATA rate the two figures are by definition the same, so
  // the IATA value tracks whatever is typed into Bank.
  //
  // This still matters even though the IATA column is hidden in that state:
  // the mirror writes into FORM STATE, which is what the submit builder reads
  // and - more importantly - what `initialIATARate`'s yup rule validates. The
  // schema checks it unconditionally, so without this a hidden field would
  // block submission with an error that has nowhere to render.
  //
  // Not reversed when the switch is turned ON: the mirrored figure is a
  // perfectly good starting point, and clearing it would throw away input.
  useEffect(() => {
    if (hasIATARate || !setValue) return;

    (rows ?? []).forEach((row, index) => {
      const bank = row?.initialBankRate ?? '';
      if (String(row?.initialIATARate ?? '') === String(bank)) return;

      setValue(`${name}.${index}.initialIATARate`, bank, {
        shouldDirty: true
      });
    });
  }, [hasIATARate, rows, name, setValue]);

  // Row 0 holds the base currency once one is selected. All three conditions
  // are needed - `index === 0` alone is only true once the effect above has
  // settled:
  //  - `baseCurrencyCode` may be empty, because "Add Currency" works before a
  //    base is picked. That row 0 is an ordinary row the user must still be
  //    able to edit and remove.
  //  - `rows[0]?.code` must actually BE the base. `rows` comes from useWatch and
  //    the effect runs after render, so on the render where the base has just
  //    changed (or just arrived via reset() in edit mode) row 0 still holds the
  //    previous currency. Without this check that stale row would render locked,
  //    with no remove button and a "Base currency" hint under the wrong code.
  const isBaseRow = (index) =>
    index === 0 && !!baseCurrencyCode && rows[0]?.code === baseCurrencyCode;

  const optionsPerRow = useMemo(
    () =>
      fields.map((_, index) =>
        currencyOptions.map((option) => ({
          ...option,
          // The base currency is no longer excluded outright - it occupies
          // row 0, so the generic "already used by another row" rule below is
          // what keeps it from being picked twice.
          disabled:
            option?.disabled ||
            rows.some(
              (row, rowIndex) =>
                rowIndex !== index && !!row?.code && row.code === option?.code
            )
        }))
      ),
    [fields, currencyOptions, rows]
  );

  const listError =
    get(errors, `${name}.message`) ?? get(errors, `${name}.root.message`);

  return (
    <div className="border rounded p-2 p-sm-3">
      {fields.length === 0 ? (
        <div
          className="text-muted text-center py-2"
          style={{ fontSize: '0.85rem' }}>
          Select a base currency above — it is added here automatically. Click
          “Add Currency” for any additional reporting currency.
        </div>
      ) : (
        <div
          className="d-none d-sm-flex text-muted text-uppercase mb-1 px-1 gap-2"
          style={{ fontSize: '0.72rem', letterSpacing: '0.03em' }}>
          <div className="flex-grow-1">Currency</div>
          <div style={{ width: RATE_COL_WIDTH }} className="text-center">
            Initial Bank Rate {`per (${'\u0024'})`}
          </div>
          {/* Hidden, not just locked, when the company has no separate IATA
              rate: the figure is by definition the Bank rate, so showing a
              read-only duplicate of the column beside it only raises the
              question of why there are two. The mirror effect above still
              writes the value into form state, so what is submitted and what
              is validated are unchanged - only the column is gone. */}
          {hasIATARate && (
            <div style={{ width: RATE_COL_WIDTH }} className="text-center">
              Initial IATA Rate {`per (${'\u0024'})`}
            </div>
          )}
          <div style={{ width: '2.7rem' }} />
        </div>
      )}

      {fields.map((field, index) => {
        const codeError = get(errors, `${name}.${index}.code`)?.message;
        const bankRateError = get(
          errors,
          `${name}.${index}.initialBankRate`
        )?.message;
        const iataRateError = get(
          errors,
          `${name}.${index}.initialIATARate`
        )?.message;
        // Row 0 is owned by the Base Currency dropdown: its currency select is
        // read-only and it gets no remove button, because it is the one
        // reporting currency every company must have. Only its rate is entered
        // here, like any other row's.
        //
        // The read-only part is load-bearing, not just cosmetic. If the select
        // were editable, changing it would leave no row carrying
        // baseCurrencyCode, and the pin effect looks the base's rate up by
        // exactly that code - so it would re-pin the base with an EMPTY rate
        // while the rate the user typed walked off with the currency they
        // picked. Locking the select removes that path entirely.
        const isBase = isBaseRow(index);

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
                isClearable={!isBase}
                readOnly={isBase || disabled}
                optionMaxWidth="300px"
              />
              {isBase && (
                <p className="text-muted m-0 fs-6">
                  Base currency — added automatically.
                </p>
              )}
              {codeError && <p className="text-danger m-0 fs-6">{codeError}</p>}
            </div>

            <div style={{ width: RATE_COL_WIDTH }} className="flex-shrink-0">
              <CustomInput
                control={control}
                name={`${name}.${index}.initialBankRate`}
                type="number"
                placeholder="0.00"
                disabled={disabled}
                style={{ textAlign: 'right', minHeight: '2.7rem' }}
              />
              {bankRateError && (
                <p className="text-danger m-0 fs-6">{bankRateError}</p>
              )}
            </div>

            {hasIATARate && (
              <div style={{ width: RATE_COL_WIDTH }} className="flex-shrink-0">
                <CustomInput
                  control={control}
                  name={`${name}.${index}.initialIATARate`}
                  type="number"
                  placeholder="0.00"
                  disabled={disabled}
                  style={{ textAlign: 'right', minHeight: '2.7rem' }}
                />
                {iataRateError && (
                  <p className="text-danger m-0 fs-6">{iataRateError}</p>
                )}
              </div>
            )}

            {isBase ? (
              // No remove control at all for the base currency - it is the
              // minimum requirement, not something the user opted into, so a
              // greyed-out button would only invite a click that can't work.
              // The spacer keeps this row's Currency/Rate columns lined up with
              // the rows that do have one; only needed in the side-by-side
              // layout, hence d-none below the sm breakpoint.
              <div
                className="d-none d-sm-block flex-shrink-0"
                style={{ width: '2.7rem' }}
                aria-hidden="true"
              />
            ) : (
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
            )}
          </div>
        );
      })}

      {listError && <p className="text-danger m-0 mt-1 fs-6">{listError}</p>}

      <Button
        type="button"
        variant={disabled ? mutedVariant : 'outline-danger'}
        size="sm"
        className="d-inline-flex align-items-center gap-1 mt-1"
        style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
        disabled={disabled}
        onClick={() =>
          append({ code: '', initialBankRate: '', initialIATARate: '' })
        }>
        <MdAdd size={18} /> Add Currency
      </Button>
    </div>
  );
};

export default ReportingCurrencyRepeater;
