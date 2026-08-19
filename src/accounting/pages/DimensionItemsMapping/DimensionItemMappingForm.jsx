import React, { useEffect, useMemo } from 'react';
import { Button, Table } from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';

import { API } from '@accounting/api/endpoints';
import usePatch from '@accounting/hooks/use-patch.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';
import { FORM_TEXTS } from '@accounting/utils/formText';

import {
  buildDimensionItemLookup,
  buildEmptyMappingRow,
  buildMappingTree,
  dimensionFieldName,
  findDuplicateMappingRows,
  flattenMappingTree
} from './dimensionItemMapping.helpers';
import { buildDimensionMappingSchema } from './dimensionItemMappingValidation';

const ROWS_FIELD = 'mappingRows';

const DimensionItemMappingForm = ({
  existingTree = [],
  isTreeLoading = false,
  onSaved = () => {}
}) => {
  const { dimensionFields, dimensionLoading } = useCompanyDimensions({
    ordered: true
  });

  // Options are fetched per dimension only (no `parentId`): the point of this
  // screen is to CREATE the parent-child links, so filtering a child dimension
  // by an already-mapped parent would hide exactly the items being mapped.
  const { getOptions, ensureOptions, optionsMap } = useDimensionOptions({});

  useEffect(() => {
    dimensionFields.forEach((dimension) => ensureOptions(dimension?.id));
  }, [dimensionFields, ensureOptions]);

  const validationSchema = useMemo(
    () => buildDimensionMappingSchema(dimensionFields),
    [dimensionFields]
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: { [ROWS_FIELD]: [] }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: ROWS_FIELD
  });

  const emptyRow = useMemo(
    () => buildEmptyMappingRow(dimensionFields),
    [dimensionFields]
  );

  // Prefill from the saved tree - this form submits the WHOLE mapping, so it
  // has to start out as whatever is currently stored, not empty.
  const prefillRows = useMemo(() => {
    if (!dimensionFields.length) return [];

    const rows = flattenMappingTree(existingTree, dimensionFields);

    return rows.length ? rows : [emptyRow];
  }, [existingTree, dimensionFields, emptyRow]);

  useEffect(() => {
    // Wait for the tree query to settle first, otherwise the form briefly
    // resets to a single empty row and would discard anything typed in that
    // window once the real mapping lands.
    if (isTreeLoading || !prefillRows.length) return;
    reset({ [ROWS_FIELD]: prefillRows });
  }, [prefillRows, reset, isTreeLoading]);

  const watchedRows = useWatch({ control, name: ROWS_FIELD });

  // Live duplicate feedback, so the user sees it while picking rather than
  // only after pressing Submit.
  const duplicateRowNumbers = useMemo(
    () => findDuplicateMappingRows(watchedRows ?? [], dimensionFields),
    [watchedRows, dimensionFields]
  );

  const optionsByDimensionId = useMemo(() => {
    const accumulator = {};
    dimensionFields.forEach((dimension) => {
      accumulator[dimension?.id] = getOptions(dimension?.id);
    });
    return accumulator;
    // optionsMap is the store getOptions reads from - it drives recomputation
  }, [dimensionFields, getOptions, optionsMap]);

  const itemLookup = useMemo(
    () => buildDimensionItemLookup({ optionsByDimensionId, existingTree }),
    [optionsByDimensionId, existingTree]
  );

  const onSuccess = (message) => {
    notifySuccess(message ?? 'Mapping saved successfully');
    onSaved();
  };

  const { mutate: saveMapping, isLoading: saveInProgress } = usePatch(
    API.CompanyDimensionItemsMapping,
    onSuccess
  );

  const onSubmit = (formData = {}) => {
    const payload = buildMappingTree({
      rows: formData?.[ROWS_FIELD] ?? [],
      dimensionFields,
      itemLookup
    });

    if (!payload.length) {
      notifyError('Add at least one mapping before submitting');
      return;
    }

    saveMapping(payload);
  };

  const onInvalid = (formErrors = {}) => {
    // The duplicate rule lives on the array itself, so its message is the one
    // worth surfacing as a toast; per-cell errors already render inline.
    notifyError(
      formErrors?.[ROWS_FIELD]?.message ??
        'Please fix the highlighted mapping rows'
    );
  };

  const handleFormReset = async () => {
    if (fields.length > 1) {
      const confirmed = await checkForConfirmation({
        msg: `Do you really want to discard all ${fields.length} mapping rows and start again from the saved mapping?`,
        isWarning: true
      });

      if (!confirmed) return;
    }

    reset({ [ROWS_FIELD]: prefillRows.length ? prefillRows : [emptyRow] });
  };

  const columnCount = dimensionFields.length + 2; // SL + dimensions + action
  const duplicateMessage = errors?.[ROWS_FIELD]?.message;
  const isBusy = saveInProgress || dimensionLoading || isTreeLoading;

  if (!dimensionLoading && !dimensionFields.length) {
    return (
      <div className="text-center text-muted py-4 fst-italic">
        No company dimensions configured yet - set them up in Dimension Setup
        first.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <Table responsive bordered hover className="mb-2">
        <thead className="thead-primary">
          <tr>
            <th className="text-center" style={{ width: '4rem' }}>
              SL
            </th>
            {dimensionFields.map((dimension) => (
              <th key={dimension?.id} style={{ minWidth: '12rem' }}>
                {dimension?.label}
              </th>
            ))}
            <th className="text-center" style={{ width: '6rem' }}>
              Action
            </th>
          </tr>
        </thead>

        <tbody>
          {fields.map((row, index) => {
            const isDuplicate = duplicateRowNumbers.includes(index + 1);

            return (
              <tr
                key={row.id}
                style={
                  isDuplicate
                    ? { background: 'rgba(220, 53, 69, 0.12)' }
                    : undefined
                }>
                <td className="text-center align-middle">{index + 1}</td>

                {dimensionFields.map((dimension) => (
                  <td key={dimension?.id}>
                    <CommonInputFields
                      type="searchableDropdown"
                      name={`${ROWS_FIELD}.${index}.${dimensionFieldName(dimension?.id)}`}
                      control={control}
                      errors={errors}
                      nestedData
                      noBottomMargin
                      options={optionsByDimensionId[dimension?.id] ?? []}
                      placeholder={`Select ${dimension?.label}`}
                      optionMaxWidth="400px"
                      isClearable
                    />
                  </td>
                ))}

                <td className="text-center align-middle">
                  <CommonTooltip text="Remove">
                    <Button
                      type="button"
                      className="p-0"
                      variant="none"
                      onClick={() => fields.length > 1 && remove(index)}>
                      <MdRemoveCircle
                        style={{
                          width: '2rem',
                          height: '2rem',
                          color: fields.length < 2 ? 'gray' : 'red',
                          cursor: fields.length < 2 ? 'not-allowed' : 'pointer'
                        }}
                      />
                    </Button>
                  </CommonTooltip>
                </td>
              </tr>
            );
          })}

          {!fields.length && (
            <tr>
              <td colSpan={columnCount} className="text-center text-muted py-3">
                No mapping rows - use the + button to add one.
              </td>
            </tr>
          )}
        </tbody>

        {!!duplicateMessage && (
          <tfoot>
            <tr>
              <td colSpan={columnCount}>
                <span className="text-danger d-block text-center">
                  {duplicateMessage}
                </span>
              </td>
            </tr>
          </tfoot>
        )}
      </Table>

      <div className="d-flex align-items-center justify-content-between gap-3">
        <CommonTooltip text="Add mapping row" placement="top">
          <Button
            type="button"
            className="p-0"
            variant="none"
            onClick={() => append(emptyRow)}>
            <MdAddCircle size={32} style={{ color: 'green' }} />
          </Button>
        </CommonTooltip>

        <div className="d-flex align-items-center gap-3">
          <Button
            type="button"
            variant="danger"
            onClick={handleFormReset}
            disabled={isBusy}>
            {FORM_TEXTS.RESET}
          </Button>

          <Button type="submit" variant="success" disabled={isBusy}>
            {FORM_TEXTS.SUBMIT}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default DimensionItemMappingForm;
