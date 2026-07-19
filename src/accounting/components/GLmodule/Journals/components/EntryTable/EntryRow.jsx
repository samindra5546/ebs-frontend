import { Button } from 'react-bootstrap';
import { MdAttachFile, MdRemoveCircle } from 'react-icons/md';
import CommonInputFields from '@/accounting/components/common/CommonInputFields';
import OverlayInput from '@/accounting/components/GLmodule/Helpers365/OverlayInput';
import { allowOnlyNumber } from '@/accounting/utils/commonFunc';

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
  rowExcludedFromTax,
  remove,
  openAttachment
}) {
  const base = `transactionDetailsGlobals.${index}`;
  const attachmentCount = watch(`${base}.attachment`)?.length ?? 0;

  return (
    <tr>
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
        </div>
      </td>

      {/*------------- Account Name -------------*/}
      <td className="p-1">
        <div style={{ minWidth: '120px' }}>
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
            options={getValues(`${base}.scbDropdown`)}
            dataLabel="name"
            dataValue="id"
            customMinWidth="5rem"
            readOnly={
              !Array.isArray(watch(`${base}.scbDropdown`)) ||
              watch(`${base}.scbDropdown`).length === 0
            }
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
            disabled={watch(`${base}.crAmount`)}
            control={control}
            onKeyPress={allowOnlyNumber}
            onChangeCustom={formatAmountInput}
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
            disabled={watch(`${base}.drAmount`)}
            control={control}
            onKeyPress={allowOnlyNumber}
            onChangeCustom={formatAmountInput}
          />
        </div>
      </td>

      {/*------------- Other Info -------------*/}
      <td className="p-1">
        <div style={{ minWidth: '250px' }}>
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
        <div style={{ minWidth: '150px' }}>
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
      </td>

      {/*------------- tax checkbox -------------*/}
      {hasExcludePermission && (
        <td>
          <div className="text-center mt-2">
            <CommonInputFields
              errors={errors}
              type={'checkbox'}
              name={`${base}.isIgnore`}
              control={control}
              onChange={rowExcludedFromTax}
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

      {/*------------- Action Button -------------*/}
      <td>
        <div className="text-center" style={{ minWidth: '3rem' }}>
          <Button
            type="button"
            className="p-0 m-0"
            variant="none"
            onClick={() => remove(index)}>
            <MdRemoveCircle
              style={{
                fontSize: '25px',
                color: rowCount < 3 ? 'gray' : 'red',
                cursor: 'pointer'
              }}
            />
          </Button>
        </div>
      </td>
    </tr>
  );
}
