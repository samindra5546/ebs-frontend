// --- third-party packages ---
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { BiInfoCircle } from 'react-icons/bi';

// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { rateFieldName } from '@accounting/components/GLmodule/Helpers365/rateInformation';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '@accounting/utils/commonFunc';

// --- local ---
import styles from './VoucherHeader.module.css';

/**
 * Rate information for the single voucher: Rate Type plus one "1 USD = X" input
 * per reporting currency.
 *
 * There is no static field config behind this any more - which currencies show
 * up, and whether Rate Type is a choice at all, come from company setup via
 * useVoucherRateFields.js. The batch voucher renders the same three pieces
 * inline in VoucherAccordionItem.jsx; keep the two in step.
 *
 * Editing a rate flags `isRateModified` (audit) and shows the red info icon.
 */
export default function CurrencyRateSection({
  control,
  errors,
  watch,
  isRateLoaded,
  rateTypeOptions,
  showRateType,
  rateCurrencies,
  transDate,
  handleRateTypeChange,
  handleRateEdited,
  getHelpingText
}) {
  const isRateModified = !!watch('isRateModified');
  const lastCurrencyId = rateCurrencies?.at(-1)?.id;

  return (
    <>
      {/* Only a choice when the company maintains separate IATA rates -
          otherwise useVoucherRateFields.js pins the voucher to Bank. */}
      {showRateType && (
        <div className={styles['header-field']}>
          <CommonInputFields
            label="Rate Type"
            floatingLabel
            noBottomMargin
            errors={errors}
            control={control}
            type="searchableDropdown"
            name="rateType"
            options={rateTypeOptions}
            // Never clearable - a voucher is always Bank or IATA,
            // never neither.
            isClearable={false}
            required
            readOnly={!isRateLoaded || !transDate}
            onChangeHandler={handleRateTypeChange}
          />
        </div>
      )}

      {/* One per reporting currency. USD is excluded (every rate is quoted per
          dollar, so "1 USD = USD" is a fixed 1); the branch's own currency is in
          here and editable like the rest. */}
      {rateCurrencies?.map((currency) => (
        <div key={currency?.id} className={styles['header-field']}>
          <CommonInputFields
            label={`1 USD = ${currency?.code ?? ''}`}
            floatingLabel
            noBottomMargin
            errors={errors}
            control={control}
            type="text"
            placeholder="Auto Fill"
            name={rateFieldName(currency.id)}
            nestedData
            required
            disabled={!isRateLoaded}
            helpingText={getHelpingText(currency)}
            onKeyPress={(e) => allowOnlyNumber(e)}
            onChangeCustom={(e) => {
              handleRateEdited();
              handleDecimalInputs(e);
            }}
          />
          {isRateModified && currency?.id === lastCurrencyId && (
            <span className={styles['rate-modified-icon']}>
              <OverlayTrigger
                overlay={
                  <Tooltip className="custom-tooltip-style">
                    Currency rate modified
                  </Tooltip>
                }>
                <BiInfoCircle color="red" size={18} />
              </OverlayTrigger>
            </span>
          )}
        </div>
      ))}
    </>
  );
}
