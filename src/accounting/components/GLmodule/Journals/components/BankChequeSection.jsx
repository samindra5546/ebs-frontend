import { useEffect, useState } from 'react';
import { Accordion, Col, Row } from 'react-bootstrap';
import { useFormState } from 'react-hook-form';
import get from 'lodash/get';
import CommonInputFields from '@/accounting/components/common/CommonInputFields';

const CHEQUE_SECTION_KEY = 'cheque-info';

/**
 * Cheque information (bank-payment path), in a collapsible accordion.
 *
 * Collapsed uses Bootstrap's `.collapse:not(.show) { display: none }`, so the
 * fields are genuinely removed from the layout - which is what keeps them out
 * of the tab order rather than merely hidden. (Anything relying on
 * `offsetParent`, e.g. focusUtils' getTabbables, agrees.)
 *
 * Expire date is bounded by the pass date.
 */
export default function BankChequeSection({
  section,
  control,
  errors,
  passDate,
  setValue
}) {
  // Closed by default, per product decision - the section starts out of the way
  // and the user opens it when they need it. Note the consequence: the cheque
  // fields ARE required on the bank path, so submitting without ever opening
  // this fails validation and the effect below pops it open with the errors
  // showing.
  const [isOpen, setIsOpen] = useState(false);

  // Only `submitCount` is read, so RHF's formState proxy subscribes this
  // component to that one field - it re-renders once per submit, not on every
  // keystroke in the form.
  const { submitCount } = useFormState({ control });

  // lodash get, not errors[name]: batch voucher's field names are nested paths
  // (`moduleWiseTransactions.0.bankId`) while single voucher's are flat
  // (`bankId`), and the same component renders both. Matches how
  // CustomFieldLayout resolves the message it prints under each field.
  const hasFieldError = (section?.fields ?? []).some((field) =>
    get(errors, field?.name)
  );

  // A validation error while the section is collapsed would otherwise be
  // invisible - the user just sees "submit did nothing" with no field to look
  // at. Force it open so the errors are on screen. Only ever opens; it never
  // collapses the section back.
  //
  // `submitCount` is in the deps for a reason: without it this only fires on
  // hasFieldError's false->true edge, so once the errors were already on the
  // form, a user who collapsed the section again could never get it to reopen -
  // the flag stayed true and the effect never re-ran. Keying on the submit
  // attempt as well means every further failed submit reopens it, while a
  // deliberate close still sticks until they try again.
  useEffect(() => {
    if (hasFieldError) setIsOpen(true);
  }, [hasFieldError, submitCount]);

  return (
    <Accordion
      activeKey={isOpen ? CHEQUE_SECTION_KEY : null}
      onSelect={(key) => setIsOpen(key === CHEQUE_SECTION_KEY)}
      // Stable class so the shared focus-ring block can reach this header in
      // single voucher too - batch gets it anyway via .multi-voucher-container,
      // but single's rings are scoped to .single-voucher-table (the row table),
      // which this sits outside of.
      className="voucher-cheque-accordion mb-3">
      <Accordion.Item eventKey={CHEQUE_SECTION_KEY}>
        <Accordion.Header>
          <span className="fw-bold">Cheque Information</span>
        </Accordion.Header>

        <Accordion.Body>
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
                  // Required: without it CustomFieldLayout looks the error up as
                  // errors[name], a FLAT key read. Batch voucher's names are
                  // paths (`moduleWiseTransactions.0.bankId`), so that lookup
                  // always missed and the message never rendered even though
                  // validation was failing. nestedData switches it to
                  // lodash get(errors, name), which is also correct for single
                  // voucher's flat names - so it's passed unconditionally.
                  nestedData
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
                    onChangeHandler: () => {
                      if (field?.name?.endsWith('bankId')) {
                        setValue(
                          field.name.replace(/bankId$/, 'bankBranchId'),
                          '',
                          { shouldDirty: true }
                        );
                      }
                    }
                  })}
                />
              </Col>
            ))}
          </Row>
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
}
