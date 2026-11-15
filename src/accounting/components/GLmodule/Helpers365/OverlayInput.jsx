// --- third-party packages ---
import React, { useEffect, useRef, useState } from 'react';
import { AiOutlineClose } from 'react-icons/ai';

// --- @accounting module ---
import { focusNextAfter } from '@accounting/utils/focusUtils';

// --- local ---
import OverlayContainer, { CLOSE_REASON } from './OverlayContainer';

// Name of the Account Number subfield (`accNumber` / `offset_accNumber` once
// prefixed). The clear button's row-level reset is keyed off it.
const ACCOUNT_FIELD_KEY = 'accNumber';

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
  inputRef = null,
  // e2e hook; the popup it opens is `${testId}-popup`. Destructured so it
  // never reaches OverlayContainer through ...props under the wrong name.
  testId = 'account-details',
  ...props
}) => {
  const [overlayFieldValue, setOverlayFieldValue] = useState('');

  const overlayInputFieldRef = useRef(null);

  // Bridges the internal ref (which anchors the portal via `targetRef`) to an
  // optional caller-supplied ref, so a parent can move focus into this cell.
  // Voucher365 uses it to land on the new row's Account Details right after
  // appending a row. Assigning both keeps `targetRef` working unchanged, and
  // `inputRef` is destructured above so it never leaks into `...props` and on
  // to OverlayContainer.
  const setInputRef = (node) => {
    overlayInputFieldRef.current = node;
    if (typeof inputRef === 'function') inputRef(node);
    else if (inputRef) inputRef.current = node;
  };

  // Guards the open-on-focus behaviour below. Closing the popup and handing
  // focus back to this textarea would otherwise instantly REOPEN it: onFocus
  // toggles on `isActive`, and `isActive` is already false by the time focus
  // lands (setActiveOverlay(null) has run), so the toggle reads as "open".
  const suppressOpenOnFocusRef = useRef(false);

  const returnFocusToAnchor = () => {
    const node = overlayInputFieldRef.current;
    if (!node) return;
    suppressOpenOnFocusRef.current = true;
    node.focus();
    // Never leave the latch armed. `focus()` on an already-focused element
    // fires no focus event, so nothing would consume the flag and the user's
    // next genuine click would be swallowed. focus() dispatches synchronously,
    // so by the time this runs onFocus has already had its chance.
    setTimeout(() => {
      suppressOpenOnFocusRef.current = false;
    }, 0);
  };

  const handleOverlayClose = (reason) => {
    setOverlayFieldValue(displayValue());
    setActiveOverlay(null);

    // Committing (Enter or the ✓ button) means "this cell is done" - carry on
    // to the next control in the row, i.e. Descriptions. Falls back to the
    // cell itself if there is somehow nothing after it, so focus is never
    // dropped to <body> when the portal unmounts.
    if (reason === CLOSE_REASON.CONFIRM) {
      if (!focusNextAfter(overlayInputFieldRef.current)) returnFocusToAnchor();
      return;
    }

    // Escape abandons: stay on the cell the user came from.
    if (reason === CLOSE_REASON.ESCAPE) returnFocusToAnchor();
  };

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
          ref={setInputRef}
          className="form-control"
          data-testid={testId}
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
          // placeholder={placeholderText()}
          disabled={disabled}
          onChange={(e) => {
            return;
            // setOverlayFieldValue(e.target.value);
          }}
          onFocus={() => {
            if (disabled) return;
            // Focus we handed back ourselves after a close - consume the latch
            // and stay closed instead of toggling straight back open.
            if (suppressOpenOnFocusRef.current) {
              suppressOpenOnFocusRef.current = false;
              return;
            }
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
                  // Row-level reset for the ACCOUNT field only (2026-11-15).
                  // formIndex is the row prefix in front of `accNumber`; for
                  // any other dropdown in the popup (Sub Ledger, every
                  // dimension) split('accNumber') found nothing and returned
                  // the field's whole name, and since batch voucher passes
                  // setValue as resetField these writes CREATED keys such as
                  // `dimension_<guid>budgetAmount` = '0.00'. buildDimensionItem
                  // then sent that as a fake dimension
                  // `"<guid>budgetAmount": { "id": "0.00" }`.
                  if (clearReset && field?.name?.endsWith(ACCOUNT_FIELD_KEY)) {
                    const formIndex = field.name.slice(
                      0,
                      -ACCOUNT_FIELD_KEY.length
                    );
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
        <small
          className="text-danger form-text text-wrap"
          data-testid={`${testId}-error`}>
          {errorMessages[0]}
        </small>
      )}

      {/* ---------- form container ---------- */}
      {!disabled && isActive && (
        <OverlayContainer
          targetRef={overlayInputFieldRef}
          onClose={handleOverlayClose}
          testId={`${testId}-popup`}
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
