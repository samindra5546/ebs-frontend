import React, { useEffect, useRef, useState } from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import OverlayContainer from './OverlayContainer';

const OverlayInput = ({
  control,
  errors,
  rowIndex,
  colIndex,
  voucherIndex,
  getValues,
  resetField,
  subFields = [],
  activeOverlay,
  setActiveOverlay,
  clearReset = false,
  rowHeight = 1,
  errorCheckingKeys = [],
  disabled = false,
  ...props
}) => {
  const [overlayFieldValue, setOverlayFieldValue] = useState('');

  const overlayInputFieldRef = useRef(null);

  const isActive =
    activeOverlay?.rowIndex === rowIndex &&
    activeOverlay?.colIndex === colIndex &&
    activeOverlay?.voucherIndex === voucherIndex;

  const sortFields = () => {
    if (!Array.isArray(subFields)) return [];

    return [...subFields]?.sort((a, b) => {
      const orderA = a?.displayOrder
        ? parseInt(a.displayOrder, 10)
        : subFields.indexOf(a);
      const orderB = b?.displayOrder
        ? parseInt(b.displayOrder, 10)
        : subFields.indexOf(b);
      return orderA - orderB;
    });
  };

  const displayValue = () => {
    if (!subFields?.length) return '';
    const sortedFields = sortFields();

    return sortedFields
      ?.map((f) => {
        // if (f?.displayFieldNameKey?.endsWith('accName')) return null; // exception
        const value = f?.displayFieldNameKey
          ? getValues(f.displayFieldNameKey)
          : null;
        return value || null;
      })
      ?.filter(Boolean)
      ?.join(' > ');
  };

  const placeholderText = () => {
    if (!subFields?.length) return '';
    const sortedFields = sortFields();

    return (
      sortedFields
        ?.map((f) => f?.placeholderLabel || f?.label)
        // ?.filter(
        //   (label) => label && !['Account Number', 'Account Name'].includes(label)
        // )
        ?.filter(Boolean)
        ?.join(' > ')
    );
  };

  // Re-sync whenever this field becomes disabled too, not just on
  // open/close - that's exactly when the Dr/Cr side-exclusivity logic
  // (Voucher365.jsx's clearSideFields) has just wiped the underlying
  // subFields' values via setValue, and this cached display text would
  // otherwise keep showing the stale summary until the user reopens it.
  useEffect(() => {
    setOverlayFieldValue(displayValue());
  }, [isActive, disabled]);

  const currentRowErrors =
    errors?.moduleWiseTransactions?.[voucherIndex]
      ?.moduleWiseTransactionDetails?.[rowIndex] || {};

  const errorMessages = errorCheckingKeys
    ?.map((key) => currentRowErrors?.[key]?.message)
    ?.filter(Boolean);

  return (
    <>
      <div
        title={overlayFieldValue || 'Auto-filled'}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          marginBottom: '0.375rem'
          // margin: 0
        }}>
        <textarea
          ref={overlayInputFieldRef}
          className="form-control"
          rows={rowHeight}
          style={{
            resize: 'both',
            paddingRight: '1.75rem',
            paddingLeft: '7px',
            width: '100%',
            position: 'relative',
            borderRadius: '0.625rem',
            lineHeight: '1.25'
          }}
          value={overlayFieldValue}
          placeholder={placeholderText()}
          disabled={disabled}
          onChange={(e) => {
            return;
            // setOverlayFieldValue(e.target.value);
          }}
          onFocus={() => {
            if (disabled) return;
            isActive
              ? setActiveOverlay(null)
              : setActiveOverlay({ rowIndex, colIndex, voucherIndex });
          }}
        />

        {/* ---------- clear button ---------- */}
        {!disabled && overlayFieldValue && (
          <AiOutlineClose
            size={16}
            onClick={() => {
              setOverlayFieldValue('');
              subFields?.map((field) => {
                resetField(field?.name, null);
                if (
                  field?.type === 'searchableDropdown' ||
                  field?.type === 'autocomplete'
                ) {
                  if (clearReset) {
                    const formIndex = `${field?.name?.split('accNumber')[0]}`;
                    resetField(`${formIndex}chartofAccountId`, null);
                    resetField(`${formIndex}reconGLType`, null);
                    resetField(`${formIndex}reconAccountName`, '');
                    resetField(`${formIndex}budgetAmount`, '0.00');
                  }

                  resetField(field?.displayFieldNameKey, '');
                }
              });
            }}
            style={{
              position: 'absolute',
              right: '0.65rem',
              cursor: 'pointer',
              color: 'inherit'
            }}
          />
        )}
      </div>

      {errorMessages.length > 0 && (
        <small className="text-danger form-text text-wrap">
          {errorMessages[0]}
        </small>
      )}

      {/* ---------- form container ---------- */}
      {!disabled && isActive && (
        <OverlayContainer
          targetRef={overlayInputFieldRef}
          onClose={() => {
            setOverlayFieldValue(displayValue());
            setActiveOverlay(null);
          }}
          fields={subFields}
          control={control}
          errors={errors}
          {...props}
        />
      )}
    </>
  );
};

export default OverlayInput;
