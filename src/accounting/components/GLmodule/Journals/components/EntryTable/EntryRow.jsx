// --- third-party packages ---
import { Button } from 'react-bootstrap';
import {
  MdAddCircle,
  MdAttachFile,
  MdContentCopy,
  MdRemoveCircle
} from 'react-icons/md';

// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import OverlayInput from '@accounting/components/GLmodule/Helpers365/OverlayInput';
import { allowOnlyNumber } from '@accounting/utils/commonFunc';

// --- local ---
import CurrentBalance from './CurrentBalance';
import { isBankReconRow } from '../../logic/bankReference';

// limit amount inputs to 13 integer + 2 decimal digits (one decimal point)
const formatAmountInput = (e) => {
  let input = e.target.value;
  input = input
    .replace(/[^\d.]/g, '')
    .replace(/^(\d*\.)(.*)$/, (_, g1, g2) => `${g1}${g2.replace(/\./g, '')}`);
  const parts = input.split('.');
  if (parts[0].length > 13) {
    parts[0] = parts[0].slice(0, 13);
  }
  if (parts[1] && parts[1].length > 2) {
    parts[1] = parts[1].slice(0, 2);
  }
  e.target.value = parts.join('.');
};

/**
 * One double-entry row: account no/name, S/C/B, Dr/Cr (mutually exclusive),
 * Other-Info overlay (dimensions), remarks, ex-tax checkbox, delete.
 * Presentational — all state/handlers come from props.
 */
export default function EntryRow({
  index,
  rowCount,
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
  scePool = [],
  addToScePool = () => {},
  remove,
  onCopyReference = () => {},
  openAttachment,
  isLastRow,
  onAddRow,
  addRowBtnRef
}) {
  const base = `transactionDetailsGlobals.${index}`;
  const attachmentCount = watch(`${base}.attachment`)?.length ?? 0;

  const rowScbDropdown = watch(`${base}.scbDropdown`);
  const isReconRow = Array.isArray(rowScbDropdown) && rowScbDropdown.length > 0;
  const sceOptions = isReconRow ? rowScbDropdown : scePool;

  const isBankRow = isBankReconRow({
    isReconGL: watch(`${base}.isReconGL`),
    reconGlId: watch(`${base}.reconGlId`),
    reconGlFor: watch(`${base}.reconGlFor`)
  });

  // The icon was already greyed below 3 rows, but the click handler ignored it
  // and would happily delete down to nothing. Honour what the colour promised.
  const canRemoveRow = rowCount > 2;

  // A side that `+` merely SUGGESTED must not lock the opposite one: the
  // balancing amount is pre-filled for convenience, but the user is still free
  // to enter the other side instead. Without this the seeded value would
  // immediately disable its counterpart via the Dr-XOR-Cr rule below and there
  // would be no way to override it.
  const suggestedSide = watch(`${base}.suggestedSide`);
  const drDisabled = suggestedSide !== 'cr' && !!watch(`${base}.crAmount`);
  const crDisabled = suggestedSide !== 'dr' && !!watch(`${base}.drAmount`);

  // Typing into either amount means the user has committed to a side, so the
  // suggestion stops being one. If they typed into the OTHER side, wipe the
  // suggested amount too so the row never ends up with both sides filled.
  const handleAmountChange = (side) => (e) => {
    formatAmountInput(e);
    const suggested = getValues(`${base}.suggestedSide`);
    if (!suggested) return;
    setValue(`${base}.suggestedSide`, null);
    if (suggested !== side) setValue(`${base}.${suggested}Amount`, '');
  };

  return (
    <tr data-testid="voucher-row" data-row-index={index}>
      {/*------------- SL Number -------------*/}
      <td>{index + 1}</td>

      {/*------------- Account Number -------------*/}
      <td className="p-1">
        <div style={{ minWidth: '150px' }}>
          <div className="position-relative">
            <CommonInputFields
              errors={errors}
              type={'autocomplete'}
              name={`${base}.accountNo`}
              options={allGlFiltered}
              dataLabel="accountNo"
              dataValue="accountNo"
              control={control}
              getSelectedValue={(obj) => {
                getSelectedValueGlName(obj, base);
              }}
              onPasteAutoFill
              noBottomMargin
              nestedData
              optionMaxHeight={'200px'}
            />
          </div>
          <CurrentBalance watch={watch} base={base} />
        </div>
      </td>

      {/*------------- Account Name -------------*/}
      <td className="p-1">
        <div style={{ minWidth: '260px' }}>
          <CommonInputFields
            errors={errors}
            type={'text'}
            name={`${base}.accName`}
            control={control}
            disabled={true}
            noBottomMargin
            nestedData
          />
        </div>
      </td>

      {/*------------- S/C/E -------------*/}
      <td className="p-1">
        <div style={{ minWidth: '180px' }}>
          <CommonInputFields
            control={control}
            type={'searchableDropdown'}
            name={`${base}.scbId`}
            errors={errors}
            placeholder={'Any'}
            showToolTip
            toolTipKey="indicatorName"
            options={sceOptions}
            dataLabel="name"
            dataValue="id"
            customMinWidth="5rem"
            onChangeHandler={(option) => {
              if (isReconRow) {
                addToScePool({
                  ...option,
                  reconGlFor: getValues(`${base}.reconGlFor`)
                });
                return;
              }
              setValue(`${base}.reconGlFor`, option?.reconGlFor ?? '', {
                shouldDirty: true
              });
            }}
            nestedData
            noBottomMargin
          />
        </div>
      </td>

      {/*------------- Dr. amount -------------*/}
      <td className="p-1">
        <div style={{ minWidth: '120px' }}>
          <CommonInputFields
            noBottomMargin
            errors={errors}
            nestedData
            type={'text'}
            style={{ textAlign: 'right' }}
            name={`${base}.drAmount`}
            id={`${base}.drAmount`}
            disabled={drDisabled}
            control={control}
            onKeyPress={allowOnlyNumber}
            groupSeparatedAmount
            onChangeCustom={handleAmountChange('dr')}
          />
        </div>
      </td>

      {/*------------- Cr. amount -------------*/}
      <td className="p-1">
        <div style={{ minWidth: '120px' }}>
          <CommonInputFields
            noBottomMargin
            errors={errors}
            nestedData
            type={'text'}
            style={{ textAlign: 'right' }}
            name={`${base}.crAmount`}
            // Stable id - see the Dr. amount cell above.
            id={`${base}.crAmount`}
            disabled={crDisabled}
            control={control}
            onKeyPress={allowOnlyNumber}
            groupSeparatedAmount
            onChangeCustom={handleAmountChange('cr')}
          />
        </div>
      </td>

      {/*------------- Other Info -------------*/}
      <td className="p-1">
        <div style={{ minWidth: '180px' }}>
          <OverlayInput
            rowHeight={2}
            control={control}
            errors={errors}
            getValues={getValues}
            resetField={setValue}
            label={`Other Information > Row #${index + 1} :`}
            rowIndex={index}
            colIndex={index}
            voucherIndex={index}
            activeOverlay={activeOverlay}
            setActiveOverlay={setActiveOverlay}
            subFields={centerSetupSection[0].fields?.map((descField) => ({
              ...descField,
              displayFieldNameKey: `${base}.${descField?.displayFieldNameKey}`,
              name: `${base}.${descField?.name}`,
              ...(descField?.isDynamic && {
                options: getOptions(
                  descField?.id,
                  watch(`${base}.dimension_${descField?.parentId}`)
                ),
                handler: (data) => {
                  handleDimensionChange(descField, data);
                  dimensionDropdownHandler(data, descField, `${base}.`);
                }
              })
            }))}
          />
        </div>
      </td>

      {/*------------- Descriptions -------------*/}
      <td className="p-1">
        <div style={{ minWidth: '150px' }}>
          <CommonInputFields
            type={'htmlTextarea'}
            name={`${base}.accParticular`}
            control={control}
            noBottomMargin
            rows={1}
            placeholder="Descriptions"
          />

          {errors?.transactionDetailsGlobals && (
            <div className="text-danger">
              {
                errors?.transactionDetailsGlobals?.[index]?.accParticular
                  ?.message
              }
            </div>
          )}
        </div>
      </td>

      {/*------------- Reference -------------*/}
      <td className="p-1">
        <div
          className="d-flex align-items-center gap-1"
          style={{ minWidth: '140px' }}>
          <div className="flex-grow-1" style={{ minWidth: 0 }}>
            <CommonInputFields
              errors={errors}
              type={'htmlTextarea'}
              name={`${base}.reference`}
              control={control}
              noBottomMargin
              rows={1}
              placeholder="Reference"
            />
          </div>
          <Button
            type="button"
            className="p-0 m-0 border-0"
            variant="none"
            disabled={!isBankRow}
            aria-label="Copy reference"
            title={
              isBankRow
                ? 'Copy this bank reference to the non-bank rows'
                : 'Available on a bank account row'
            }
            data-testid="voucher-row-copy-reference"
            onClick={() => onCopyReference(index)}>
            <MdContentCopy
              style={{
                fontSize: '20px',
                color: isBankRow ? 'var(--primary)' : 'gray'
              }}
            />
          </Button>
        </div>
      </td>

      {/*------------- tax checkbox -------------*/}
      {hasExcludePermission && (
        <td>
          <div className="text-center mt-2">
            {/* "Incl. Tax": checked <=> isIgnore false. The field keeps the
                backend's meaning; only the box is inverted. */}
            <CommonInputFields
              errors={errors}
              type={'checkbox'}
              name={`${base}.isIgnore`}
              control={control}
              inverted
            />
          </div>
        </td>
      )}

      {/*------------- Attachment -------------*/}
      <td className="p-1">
        <div className="text-center">
          <Button
            type="button"
            className="p-0 position-relative"
            variant="none"
            title="Add attachment"
            data-testid="voucher-row-attachment"
            onClick={() => openAttachment(index)}>
            <MdAttachFile
              style={{
                width: '1.75rem',
                height: '1.75rem',
                color: 'var(--primary)'
              }}
            />
            {attachmentCount > 0 && (
              <span
                className="badge bg-danger"
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '1.1rem',
                  height: '1.1rem',
                  minWidth: '1.1rem',
                  padding: 0,
                  borderRadius: '50%',
                  fontSize: '0.6rem',
                  lineHeight: 1
                }}>
                {attachmentCount}
              </span>
            )}
          </Button>
        </div>
      </td>

      {/*------------- Action buttons (-, and + on the last row only) -------------*/}
      <td>
        <div
          className="text-center d-flex align-items-center justify-content-center"
          style={{ minWidth: '4.5rem' }}>
          {/* aria-disabled, not `disabled`: a truly disabled button drops out of
              the tab order, so WHERE Tab lands would change with row count.
              This stays reachable with a visible focus ring but does nothing. */}
          <Button
            type="button"
            className="p-0 m-0 voucher-focusable"
            variant="none"
            aria-disabled={!canRemoveRow}
            aria-label="Remove row"
            data-testid="voucher-row-remove"
            title="Remove row"
            onClick={() => canRemoveRow && remove(index)}>
            <MdRemoveCircle
              style={{
                fontSize: '25px',
                color: canRemoveRow ? 'red' : 'gray',
                cursor: canRemoveRow ? 'pointer' : 'not-allowed'
              }}
            />
          </Button>

          {/* `+` travels with the last row. Non-last rows render a same-width
              placeholder so `-` stays aligned down the column, and an
              aria-hidden span is not focusable so it adds no tab stop. */}
          {isLastRow ? (
            <Button
              ref={addRowBtnRef}
              type="button"
              className="p-0 m-0 ms-1"
              variant="none"
              aria-label="Add row"
              title="Add row"
              data-testid="voucher-row-add"
              onClick={onAddRow}>
              <MdAddCircle
                style={{ fontSize: '25px', color: 'green', cursor: 'pointer' }}
              />
            </Button>
          ) : (
            <span
              aria-hidden="true"
              style={{ display: 'inline-block', width: '25px' }}
              className="ms-1"
            />
          )}
        </div>
      </td>
    </tr>
  );
}
