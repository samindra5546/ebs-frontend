import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { BiInfoCircle } from 'react-icons/bi';
import CommonInputFields from '@/accounting/components/common/CommonInputFields';
import { allowOnlyNumber, handleDecimalInputs } from '@/accounting/utils/commonFunc';

/**
 * Rate information: rate type + USD→target / USD→BDT / derived target→BDT.
 * Editing a rate flags `isRateModified` (audit) and shows the red info icon.
 */
export default function CurrencyRateSection({
  section,
  control,
  errors,
  watch,
  setValue,
  getHelpingText,
  handleCurrencyCategory
}) {
  return (
    <div
      className="grid gap-3"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))'
      }}>
      {section?.fields
        ?.filter((field) => !field?.stopRender)
        ?.map((field) => (
          <div key={field?.name}>
            <CommonInputFields
              errors={errors}
              control={control}
              type={field?.type}
              name={field?.name}
              label={field?.label}
              placeholder={field?.placeholder}
              disabled={field?.disabled}
              required={field?.required}
              floatingLabel={field?.floatingLabel}
              noBottomMargin={true}
              {...((field?.name === 'usdToBDTRate' ||
                field?.name === 'usdToTargetRate') && {
                helpingText: getHelpingText(field),
                onKeyPress: (e) => allowOnlyNumber(e),
                onChangeCustom: (e) => {
                  if (field?.name) setValue('isRateModified', true);
                  handleDecimalInputs(e);
                }
              })}
              {...(field?.type === 'searchableDropdown' && {
                labelKey: field?.dataLabel,
                valueKey: field?.dataValue,
                options: field?.options,
                isClearable: field.isClearable,
                readOnly: field?.disabled,
                onChangeHandler: handleCurrencyCategory
              })}
            />
          </div>
        ))}
      {!!watch('isRateModified') && (
        <div className="d-flex align-items-center mt-4">
          <OverlayTrigger
            overlay={
              <Tooltip className="custom-tooltip-style">
                Currency rate modified
              </Tooltip>
            }>
            <BiInfoCircle color="red" size={26} />
          </OverlayTrigger>
        </div>
      )}
    </div>
  );
}
