import CommonInputFields from '@/accounting/components/common/CommonInputFields';
import { Button } from 'react-bootstrap';
import { MdAddCircle } from 'react-icons/md';

/**
 * The footer rows of the entry table: Particular, Total, Remaining, (excluded
 * Remaining), Amount-in-words, and the add-row button.
 * Amount-in-words is only non-empty when Dr === Cr (handled by amountInWords()).
 */
export default function EntryTotals({
  control,
  errors,
  hasExcludePermission,
  totalAmounts,
  remainingAmounts,
  exRemainingAmounts,
  amountInWords,
  append,
  rowCount,
  journalDetailSingleRow
}) {
  return (
    <>
      <tr>
        {/*------------- Particular (moved to header as "Particular") -------------*/}
        {/*
        <td colSpan={3} rowSpan={2} className="p-1">
          <CommonInputFields
            label={'Particular'}
            floatingLabel
            errors={errors}
            type="htmlTextarea"
            name="genParticular"
            control={control}
            placeholder="Particular"
            noBottomMargin
            required
            rows={2}
          />
        </td>
        */}
        {/* spacer preserving the columns the Particular cell used to occupy */}
        <td colSpan={3}></td>

        {/*------------- total amount -------------*/}
        <td>
          <div className="text-end fs-4 fw-bold">Total Amount:</div>
        </td>
        <td className="p-1">
          <CommonInputFields
            errors={errors}
            type={'number'}
            name={`totalDrAmount`}
            control={control}
            disabled={true}
            value={totalAmounts().totalDrAmount}
            noBottomMargin
          />
        </td>
        <td className="p-1">
          <CommonInputFields
            errors={errors}
            type={'number'}
            name={`totalCrAmount`}
            control={control}
            disabled={true}
            value={totalAmounts().totalCrAmount}
            noBottomMargin
          />
        </td>
        {/* Other Info */}
        <td></td>
        {/* Descriptions */}
        <td></td>
        {/* Reference */}
        <td></td>
        {/* Ex. Tax */}
        {hasExcludePermission && <td></td>}
        {/* Attachment */}
        <td></td>
        <td>
          {/* Action */}
          <Button
            type="button"
            className="p-0 m-0"
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              display: 'flex'
            }}
            variant="none"
            onClick={() => {
              append({
                ...journalDetailSingleRow,
                serialNo: rowCount + 1
              });
            }}>
            <MdAddCircle
              style={{ width: '30px', height: '30px', color: 'green' }}
            />
          </Button>
        </td>
      </tr>

      {/*------------- remaining amount -------------*/}
      {/*
      <tr>
        <td>
          <div className="text-end fs-4 fw-bold">Remaining Amt:</div>
        </td>
        <td className="p-1">
          <CommonInputFields
            errors={errors}
            type={'number'}
            name={`remainingDrAmount`}
            control={control}
            disabled={true}
            value={remainingAmounts().remainingDrAmount}
            noBottomMargin
          />
        </td>

        <td className="p-1">
          <CommonInputFields
            errors={errors}
            type={'number'}
            name={`remainingCrAmount`}
            control={control}
            disabled={true}
            value={remainingAmounts().remainingCrAmount}
            noBottomMargin
          />
        </td>

        {hasExcludePermission && <td></td>}

        <td colSpan={2}></td>
        <td>
          <Button
            type="button"
            className="p-0 m-0"
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              display: 'flex'
            }}
            variant="none"
            onClick={() => {
              append({
                ...journalDetailSingleRow,
                serialNo: rowCount + 1
              });
            }}>
            <MdAddCircle
              style={{ width: '30px', height: '30px', color: 'green' }}
            />
          </Button>
        </td>
      </tr>
      */}

      {/*------------- excluded remaining amount -------------*/}
      {/*
      {hasExcludePermission && (
        <tr>
          <td>
            <div className="text-end fs-4 fw-bold">Ex. Remaining Amt:</div>
          </td>
          <td className="p-1">
            <CommonInputFields
              errors={errors}
              type={'number'}
              name={`exRemainingDrAmount`}
              control={control}
              disabled={true}
              value={exRemainingAmounts().remainingDrAmount}
              noBottomMargin
            />
          </td>

          <td className="p-1">
            <CommonInputFields
              errors={errors}
              type={'number'}
              name={`exRemainingCrAmount`}
              control={control}
              disabled={true}
              value={exRemainingAmounts().remainingCrAmount}
              noBottomMargin
            />
          </td>
          <td colSpan={4}></td>
        </tr>
      )}
      */}

      {/*------------- amount in words -------------*/}
      {/* <tr>
        <td colSpan={3}></td>
        <td>
          <div className="text-end fs-4 fw-bold">Amount In Words:</div>
        </td>
        <td colSpan={hasExcludePermission ? 8 : 7}>
          <div style={{ overflow: 'hidden' }}>
            <CommonInputFields
              type={'htmlTextarea'}
              name={`amountInWords`}
              control={control}
              disabled={true}
              placeholder={'Amount in Words'}
              value={amountInWords()}
              noBottomMargin
            />
          </div>
        </td>
      </tr> */}
    </>
  );
}
