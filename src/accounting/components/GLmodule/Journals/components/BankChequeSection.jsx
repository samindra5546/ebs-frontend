import { Col, Row } from 'react-bootstrap';
import CommonInputFields from '@/accounting/components/common/CommonInputFields';

/**
 * Cheque information (bank-payment path). Toggled by the "Include Cheque
 * Information" checkbox. Expire date is bounded by the pass date.
 */
export default function BankChequeSection({
  section,
  control,
  errors,
  includeChequeInfo,
  handleChequeBox,
  passDate,
  setValue
}) {
  return (
    <>
      <div className="d-flex justify-content-end mb-3">
        <div className="d-flex align-items-center justify-content-end">
          <input
            type="checkbox"
            className="form-check-input"
            id="val-includeChequeInfo"
            name="val-includeChequeInfo"
            checked={includeChequeInfo}
            onChange={handleChequeBox}
          />
          <label
            className="col-form-label ps-3"
            htmlFor="val-includeChequeInfo">
            Include Cheque Information
          </label>
        </div>
      </div>

      {includeChequeInfo && (
        <Row>
          {section?.fields?.map((field) => (
            <Col key={field?.name} xs={12} sm={6} lg={4} xl={3} xxl={2}>
              <CommonInputFields
                control={control}
                type={field?.type}
                name={field?.name}
                label={field?.label}
                placeholder={field?.placeholder}
                disabled={field?.disabled}
                required={field?.required}
                floatingLabel={field?.floatingLabel}
                noBottomMargin={field?.noBottomMargin}
                errors={errors}
                {...(field?.type === 'datePicker' && {
                  readOnly: field?.disabled,
                  canEdit: true,
                  min: field?.name?.endsWith('expireDate')
                    ? new Date(passDate)
                    : ''
                })}
                {...(field?.type === 'dropdown' && {
                  dataLabel: field?.dataLabel,
                  dataValue: field?.dataValue,
                  options: field?.options
                })}
                {...(field?.type === 'searchableDropdown' && {
                  labelKey: field?.dataLabel,
                  valueKey: field?.dataValue,
                  options: field?.options,
                  isClearable: field?.isClearable,
                  // Field names carry a namePrefix in batch voucher
                  // (`moduleWiseTransactions.<i>.bankId`) - derive the
                  // sibling branch field relative to this field's own name
                  // rather than assuming the flat single-voucher name.
                  onChangeHandler: (data) => {
                    if (field?.name?.endsWith('bankId')) {
                      setValue(field.name.replace(/bankId$/, 'bankBranchId'), '', {
                        shouldDirty: true
                      });
                    }
                    return;
                  }
                })}
              />
            </Col>
          ))}
        </Row>
      )}
    </>
  );
}
