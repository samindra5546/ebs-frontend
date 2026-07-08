import { Button } from 'react-bootstrap';
import { MdRemoveCircle } from 'react-icons/md';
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
  remove
}) {
  const base = `transactionDetailsGlobals.${index}`;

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

      {/*------------- S/C/B -------------*/}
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

      {/*------------- Remarks/Note -------------*/}
      <td className="p-1">
        <div style={{ minWidth: '150px' }}>
          <CommonInputFields
            type={'text'}
            name={`${base}.accParticular`}
            control={control}
            noBottomMargin
          />

          {errors?.transactionDetailsGlobals && (
            <div className="text-danger">
              {errors?.transactionDetailsGlobals?.[index]?.accParticular?.message}
            </div>
          )}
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
