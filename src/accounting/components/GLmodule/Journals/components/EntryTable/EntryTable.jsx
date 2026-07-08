import { Table } from 'react-bootstrap';
import styles from '@/accounting/components/GLmodule/Journals.module.css';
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
  allGlFiltered,
  getSelectedValueGlName,
  activeOverlay,
  setActiveOverlay,
  centerSetupSection,
  getOptions,
  handleDimensionChange,
  dimensionDropdownHandler,
  hasExcludePermission,
  rowExcludedFromTax,
  transactionRow,
  append,
  remove,
  totalAmounts,
  remainingAmounts,
  exRemainingAmounts,
  amountInWords,
  journalDetailSingleRow
}) {
  return (
    <div
      className={`${styles['table-container']} ${
        isReady ? '' : styles['blur']
      }`}>
      <Table responsive={isResponsive}>
        <thead className="thead-primary">
          <tr>
            <th className="text-center">SL</th>
            <th className="text-center">Account Number</th>
            <th className="text-center">Account Name</th>
            <th className="text-center">S/C/B</th>

            <th className="text-center">Dr. Amount</th>
            <th className="text-center">Cr. Amount</th>
            <th className="text-center">Other Info</th>
            <th className="text-center">Remarks / Note</th>

            {hasExcludePermission && <th className="text-center">Ex. Tax</th>}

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
              rowExcludedFromTax={rowExcludedFromTax}
              remove={remove}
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
            append={append}
            rowCount={transactionRow?.length}
            journalDetailSingleRow={journalDetailSingleRow}
          />
        </tbody>
      </Table>
    </div>
  );
}
