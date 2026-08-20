import { useEffect, useRef, useState } from 'react';
import { useWatch } from 'react-hook-form';
import CommonInputFields from '@/accounting/components/common/CommonInputFields';
import {
  fnIsVoucherDateAllowed,
  fnMaxValueDate,
  fnMinValueDate
} from '@/accounting/components/GLmodule/Helpers365/VoucherCommonFunction';

const FIELD_MIN_WIDTH = 200;
// Native <textarea> `resize` doesn't reliably reflow flex siblings when
// dragged (a well-known browser quirk - the resize handle grows the box
// independently of the flex algorithm's live redistribution). So the
// Particular field's width is driven by this custom drag handle instead:
// it sets an explicit flex-basis in px, while every sibling field stays
// `flex: 1` and shrinks/grows to fill whatever's left - genuine flex
// reflow, not the native (and unreliable) resize handle. Mirrors the same
// setup in VoucherAccordionItem.jsx (batch voucher).
const PARTICULAR_MIN_WIDTH = FIELD_MIN_WIDTH;
const PARTICULAR_MAX_WIDTH = 640;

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
  isEditMode = false
}) {
  const [particularWidth, setParticularWidth] = useState(PARTICULAR_MAX_WIDTH);
  const dragState = useRef({ startX: 0, startWidth: 0 });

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

  const stopResizingParticular = () => {
    document.removeEventListener('mousemove', handleParticularResize);
    document.removeEventListener('mouseup', stopResizingParticular);
  };

  const handleParticularResize = (e) => {
    const delta = e.clientX - dragState.current.startX;
    const next = Math.min(
      Math.max(dragState.current.startWidth + delta, PARTICULAR_MIN_WIDTH),
      PARTICULAR_MAX_WIDTH
    );
    setParticularWidth(next);
  };

  const startResizingParticular = (e) => {
    e.preventDefault();
    dragState.current = { startX: e.clientX, startWidth: particularWidth };
    document.addEventListener('mousemove', handleParticularResize);
    document.addEventListener('mouseup', stopResizingParticular);
  };

  const handleParticularResizeKeyDown = (e) => {
    const step = 20;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setParticularWidth((w) => Math.max(w - step, PARTICULAR_MIN_WIDTH));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setParticularWidth((w) => Math.min(w + step, PARTICULAR_MAX_WIDTH));
    }
  };

  // Safety net in case this form unmounts mid-drag.
  useEffect(() => stopResizingParticular, []);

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

          return (
            <div
              key={field?.name}
              style={
                isParticular
                  ? {
                      flex: `0 0 ${particularWidth}px`,
                      minWidth: `${PARTICULAR_MIN_WIDTH}px`,
                      maxWidth: '100%',
                      position: 'relative'
                    }
                  : {
                      flex: `1 1 ${FIELD_MIN_WIDTH}px`,
                      minWidth: `${FIELD_MIN_WIDTH}px`
                    }
              }>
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
                {...(isParticular && { style: { resize: 'none' } })}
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

              {isParticular && (
                <div
                  role="separator"
                  aria-label="Resize Particular field"
                  aria-orientation="vertical"
                  aria-valuemin={PARTICULAR_MIN_WIDTH}
                  aria-valuemax={PARTICULAR_MAX_WIDTH}
                  aria-valuenow={particularWidth}
                  tabIndex={0}
                  onMouseDown={startResizingParticular}
                  onKeyDown={handleParticularResizeKeyDown}
                  title="Drag to resize"
                  style={{
                    position: 'absolute',
                    top: 0,
                    right: '-0.375rem',
                    width: '0.75rem',
                    height: '100%',
                    cursor: 'col-resize',
                    zIndex: 2
                  }}
                />
              )}
            </div>
          );
        })}
    </>
  );
}
