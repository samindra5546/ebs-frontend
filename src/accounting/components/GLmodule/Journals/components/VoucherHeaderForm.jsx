// --- third-party packages ---
import { useEffect } from 'react';
import { useWatch } from 'react-hook-form';

// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import {
  fnIsVoucherDateAllowed,
  fnMaxValueDate,
  fnMinValueDate
} from '@accounting/components/GLmodule/Helpers365/VoucherCommonFunction';

// --- local ---
import styles from './VoucherHeader.module.css';

/**
 * General information header: voucher type, date, PO number, reference, payment mode.
 * Fields shown depend on the document type (KZ shows paymentMode, KA/KR show PO number).
 */
export default function VoucherHeaderForm({
  section,
  control,
  errors,
  yearInfo,
  selectedDocumentType,
  handleVoucherCategoryChange,
  refOptions,
  setRefOptions,
  setValue,
  isEditMode = false,
  // { [fieldName]: node } - a button rendered beside that field's control.
  fieldActions = {}
}) {
  const transDate = useWatch({ control, name: 'transDate' });

  /**
   * Voucher Date is seeded to today, but today is not necessarily a day this
   * company may post on - with weekend or holiday transactions disallowed the
   * picker refuses today while the field still shows it. Once the financial
   * period rules load, clear any date the picker itself would reject and let the
   * user choose from the calendar rather than substituting one for them.
   *
   * Skipped while editing: a saved voucher's date must survive as recorded even
   * if the calendar rules have changed since it was posted. Mirrors the same
   * correction in VoucherAccordionItem.jsx (batch voucher), which is
   * create-only and so needs no such guard.
   */
  useEffect(() => {
    if (isEditMode) return;

    const transactionData = yearInfo?.data;
    if (!transactionData || !transDate) return;
    if (fnIsVoucherDateAllowed(transDate, transactionData)) return;

    setValue('transDate', null);
  }, [isEditMode, yearInfo, transDate, setValue]);

  return (
    <>
      {section?.fields
        // ?.filter((field) => {
        //   if (selectedDocumentType === postingKeyTypesMap.get(3)) {
        //     // Show paymentMode, referenceCode, and common fields for KZ
        //     return (
        //       field?.name === 'paymentMode' ||
        //       !['purchaseOrderNumber'].includes(field?.name)
        //     );
        //   } else if (
        //     selectedDocumentType === postingKeyTypesMap.get(2) ||
        //     selectedDocumentType === postingKeyTypesMap.get(1)
        //   ) {
        //     // Show purchaseOrderNumber and common fields for KA or KR
        //     return (
        //       field?.name === 'purchaseOrderNumber' ||
        //       !['paymentMode'].includes(field?.name)
        //     );
        //   } else {
        //     // Show only common fields for other document types
        //     return !['paymentMode', 'purchaseOrderNumber'].includes(field?.name);
        //   }
        // })
        ?.map((field) => {
          const isParticular = field?.name === 'genParticular';
          const action = fieldActions?.[field?.name];

          return (
            <div
              key={field?.name}
              className={`${styles['header-field']} ${
                isParticular ? styles['header-field-full'] : ''
              } ${action ? styles['header-field-with-action'] : ''}`}>
              <CommonInputFields
                errors={errors}
                control={control}
                type={field?.type}
                name={field?.name}
                label={field?.label}
                placeholder={field?.placeholder}
                disabled={field?.disabled}
                {...(field?.name === 'transDate' && {
                  weekEnds: !yearInfo?.data?.weekendTransAllowed
                    ? yearInfo?.data?.weekends
                    : '',
                  canEdit: true, // allow keyboard input
                  holidays: !yearInfo?.data?.holidayTransAllowed
                    ? yearInfo?.data?.holidays
                    : '',
                  min: fnMinValueDate(yearInfo?.data),
                  max: fnMaxValueDate(yearInfo?.data?.activeYearToDate)
                })}
                required={field?.required}
                floatingLabel={field?.floatingLabel}
                noBottomMargin={true}
                {...((field?.type === 'htmlTextarea' ||
                  field?.type === 'textarea') && {
                  rows: field?.rows ?? 1
                })}
                {...(isParticular && {
                  style: { resize: 'vertical', minHeight: 0 }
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
                  isClearable: field.isClearable,
                  optionMaxWidth: field?.optionMaxWidth,
                  readOnly: field?.disabled,
                  onChangeHandler: (data) =>
                    handleVoucherCategoryChange(data, field)
                })}
                {...(field?.type === 'creatableSearchableDropdown' && {
                  options: refOptions,
                  onCreateOption: (data) => {
                    const newOption = {
                      value: data,
                      label: data
                    };
                    setRefOptions((prev) => [...prev, newOption]);
                    setValue(field?.name, data);
                  }
                })}
              />
              {action}
            </div>
          );
        })}
    </>
  );
}
