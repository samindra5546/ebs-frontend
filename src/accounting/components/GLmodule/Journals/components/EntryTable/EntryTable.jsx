// --- third-party packages ---
import { useEffect, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';

// --- @accounting module ---
import { countSingleBankLedgers } from '@accounting/components/GLmodule/Helpers365/bankReference';
import BankReferenceNote from '@accounting/components/GLmodule/Helpers365/BankReferenceNote';
import { defaultRowIsIgnore } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import RowAttachmentModal from '@accounting/components/GLmodule/Helpers365/RowAttachmentModal';
import styles from '@accounting/components/GLmodule/Journals.module.css';
// Focus rings for this table's Ex. Tax checkbox, Attachment button and row
// +/- buttons - shared with batch voucher, see the `.single-voucher-table`
// selectors in that file.
import '@accounting/components/GLmodule/Helpers365/__common_styles_365.css';

// --- local ---
import EntryRow from './EntryRow';
import EntryTotals from './EntryTotals';

/**
 * The double-entry Dr/Cr table. Blurred/disabled until both voucher type and date
 * are set (the gatekeepers). Renders one EntryRow per line plus the totals footer.
 * Presentational — all state/handlers come from props.
 */
export default function EntryTable({
  isResponsive,
  isReady,
  control,
  errors,
  watch,
  getValues,
  setValue,
  trigger,
  allGlFiltered,
  getSelectedValueGlName,
  activeOverlay,
  setActiveOverlay,
  centerSetupSection,
  getOptions,
  handleDimensionChange,
  dimensionDropdownHandler,
  hasExcludePermission,
  scePool,
  addToScePool,
  transactionRow,
  append,
  remove,
  totalAmounts,
  remainingAmounts,
  exRemainingAmounts,
  amountInWords,
  journalDetailSingleRow
}) {
  // index of the row whose attachment modal is open (null = closed)
  const [attachmentModalRow, setAttachmentModalRow] = useState(null);

  // `+` lives on the LAST row, so appending unmounts the very button that was
  // just activated and focus would fall back to <body> - killing keyboard flow
  // after a single Enter. Re-focus the new last row's button so `+` can be
  // pressed repeatedly. Same approach as batch voucher's Voucher365.jsx.
  const addRowBtnRef = useRef(null);
  const shouldFocusNewRow = useRef(false);
  // Which amount cell the freshly appended row should land on: 'dr' | 'cr' |
  // null (null = already balanced, so there's nothing to suggest).
  const newRowFocusSide = useRef(null);

  const handleAddRow = () => {
    // A voucher must balance, so the useful next entry is always whatever
    // closes the current Dr/Cr gap. Pre-fill that amount on the new row and
    // send focus straight to it, rather than making the user work the
    // remainder out and retype it. remainingAmounts() already derives it:
    // a Dr-heavy voucher yields remainingCrAmount and vice versa.
    const { remainingDrAmount, remainingCrAmount } = remainingAmounts();
    const owedCr = parseFloat(remainingCrAmount) || 0;
    const owedDr = parseFloat(remainingDrAmount) || 0;

    let suggestedSide = null;
    const seededAmounts = { drAmount: '', crAmount: '' };

    if (owedCr > 0) {
      suggestedSide = 'cr';
      seededAmounts.crAmount = remainingCrAmount;
    } else if (owedDr > 0) {
      suggestedSide = 'dr';
      seededAmounts.drAmount = remainingDrAmount;
    }

    newRowFocusSide.current = suggestedSide;
    shouldFocusNewRow.current = true;
    append({
      ...journalDetailSingleRow,
      isIgnore: defaultRowIsIgnore(getValues('voucherCategoryCode')),
      ...seededAmounts,
      suggestedSide,
      serialNo: transactionRow.length + 1
    });
  };

  useEffect(() => {
    if (!shouldFocusNewRow.current) return;
    shouldFocusNewRow.current = false;

    const side = newRowFocusSide.current;
    newRowFocusSide.current = null;

    // When a balancing amount was pre-filled, land on THAT cell with its text
    // selected, so typing overwrites the suggestion (the user may want a
    // different split) while Tab accepts it as-is.
    if (side) {
      const cell = document.getElementById(
        `transactionDetailsGlobals.${transactionRow.length - 1}.${side}Amount`
      );
      if (cell && !cell.disabled) {
        cell.focus();
        cell.select?.();
        return;
      }
    }

    // Nothing to balance, or that cell is unavailable: keep focus on `+` so it
    // can be pressed again, rather than dropping it to <body>.
    addRowBtnRef.current?.focus();
  }, [transactionRow.length]);

  return (
    <div
      className={`single-voucher-table ${styles['table-container']} ${
        isReady ? '' : styles['blur']
      }`}>
      <Table responsive={isResponsive} data-testid="voucher-rows">
        <thead className="thead-primary">
          <tr>
            <th className="text-center">SL</th>
            <th className="text-center">Account Number</th>
            <th className="text-center">Account Name</th>
            {/* <th className="text-center">S/C/B</th> */}
            <th className="text-center">Sub Ledger</th>

            <th className="text-center">Dr. Amount</th>
            <th className="text-center">Cr. Amount</th>
            <th className="text-center">Other Info</th>
            <th className="text-center">Descriptions</th>
            <th className="text-center">Reference</th>

            {hasExcludePermission && <th className="text-center">Incl. Tax</th>}

            <th className="text-center">Attachment</th>
            <th className="text-center"></th>
          </tr>
        </thead>

        <tbody>
          {transactionRow.map((item, index) => (
            <EntryRow
              key={item.id}
              index={index}
              rowCount={transactionRow?.length}
              control={control}
              errors={errors}
              watch={watch}
              getValues={getValues}
              setValue={setValue}
              allGlFiltered={allGlFiltered}
              getSelectedValueGlName={getSelectedValueGlName}
              activeOverlay={activeOverlay}
              setActiveOverlay={setActiveOverlay}
              centerSetupSection={centerSetupSection}
              getOptions={getOptions}
              handleDimensionChange={handleDimensionChange}
              dimensionDropdownHandler={dimensionDropdownHandler}
              hasExcludePermission={hasExcludePermission}
              scePool={scePool}
              addToScePool={addToScePool}
              remove={remove}
              openAttachment={setAttachmentModalRow}
              isLastRow={index === transactionRow.length - 1}
              onAddRow={handleAddRow}
              addRowBtnRef={
                index === transactionRow.length - 1 ? addRowBtnRef : undefined
              }
            />
          ))}

          <EntryTotals
            control={control}
            errors={errors}
            hasExcludePermission={hasExcludePermission}
            totalAmounts={totalAmounts}
            remainingAmounts={remainingAmounts}
            exRemainingAmounts={exRemainingAmounts}
            amountInWords={amountInWords}
          />
        </tbody>
      </Table>

      <BankReferenceNote
        control={control}
        name="transactionDetailsGlobals"
        countBankLedgers={countSingleBankLedgers}
        trigger={trigger}
      />

      {attachmentModalRow !== null && (
        <RowAttachmentModal
          show
          onClose={() => setAttachmentModalRow(null)}
          control={control}
          name={`transactionDetailsGlobals.${attachmentModalRow}.attachment`}
          deletedIdsName={`transactionDetailsGlobals.${attachmentModalRow}.deletedAttachmentIds`}
          voucherRowsFieldName={`transactionDetailsGlobals`}
          newAttachmentIsIgnore={defaultRowIsIgnore(
            getValues('voucherCategoryCode')
          )}
          label={`Row ${attachmentModalRow + 1} Attachments`}
        />
      )}
    </div>
  );
}
