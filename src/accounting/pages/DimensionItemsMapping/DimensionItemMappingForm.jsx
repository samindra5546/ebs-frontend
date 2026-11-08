// --- third-party packages ---
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import Select from 'react-select';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';
import usePatch from '@accounting/hooks/use-patch.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import {
  appendChildAtPath,
  buildDimensionItemLookup,
  buildMappingPayload,
  CHILDREN_KEY,
  mapNodeAtPath,
  removeNodeAtPath,
  toEditorTree,
  validateMappingTree
} from './dimensionItemMapping.helpers';

const INDENT_PER_LEVEL_PX = 16;

// react-select lives inside a `.table-responsive`, so the menu is portalled to
// <body> to escape that overflow clip (an absolutely-positioned menu would be
// cut off / would widen the scroll area).
const SELECT_STYLES = {
  control: (base, state) => ({
    ...base,
    minHeight: '2.4rem',
    borderColor: state.isFocused ? 'var(--focus-highlight)' : base.borderColor,
    boxShadow: 'none'
  }),
  indicatorSeparator: () => ({ display: 'none' }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 })
};

const optionLabel = (option) =>
  option?.code ? `${option?.name} (${option?.code})` : (option?.name ?? '');

const DimensionItemMappingForm = ({
  existingTree = [],
  isTreeLoading = false,
  onSaved = () => {}
}) => {
  // 'always': this screen builds the item tree along the dimension chain, so
  // it must not follow the "mapping not configured -> flat" rule it exists to
  // satisfy.
  const { dimensionFields, dimensionLoading } = useCompanyDimensions({
    ordered: true,
    hierarchy: 'always'
  });

  // Options are fetched per dimension only (no `parentId`) and with
  // `isMappingConsidered: false`: the point of this screen is to CREATE the
  // parent-child links, so letting the saved mapping narrow a dimension's list
  // would hide exactly the items being mapped.
  const { getOptions, ensureOptions, optionsMap } = useDimensionOptions({
    isMappingConsidered: false
  });

  useEffect(() => {
    dimensionFields.forEach((dimension) => ensureOptions(dimension?.id));
  }, [dimensionFields, ensureOptions]);

  const [editorTree, setEditorTree] = useState([]);

  // Prefill from the saved mapping - this form PATCHes the whole tree, so it
  // has to start out as whatever is currently stored.
  useEffect(() => {
    if (isTreeLoading) return;
    setEditorTree(toEditorTree(existingTree));
  }, [existingTree, isTreeLoading]);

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

  // Live feedback, so a problem shows while editing rather than only on submit.
  const { unselected, duplicates } = useMemo(
    () => validateMappingTree(editorTree),
    [editorTree]
  );

  const onSuccess = (message) => {
    notifySuccess(message ?? 'Mapping saved successfully');
    onSaved();
  };

  const { mutate: saveMapping, isLoading: saveInProgress } = usePatch(
    API.CompanyDimensionItemsMapping,
    onSuccess
  );

  const handleAddRoot = () =>
    setEditorTree((tree) => appendChildAtPath(tree, []));

  const handleAddChild = (path) =>
    setEditorTree((tree) => appendChildAtPath(tree, path));

  const handleRemove = (path) =>
    setEditorTree((tree) => removeNodeAtPath(tree, path));

  const handleSelect = (path, option) =>
    setEditorTree((tree) =>
      mapNodeAtPath(tree, path, (node) => ({
        ...node,
        itemId: option?.id ?? null
      }))
    );

  const handleReset = async () => {
    if (editorTree.length) {
      const confirmed = await checkForConfirmation({
        msg: 'Discard your changes and start again from the saved mapping?',
        isWarning: true
      });
      if (!confirmed) return;
    }

    setEditorTree(toEditorTree(existingTree));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // 2026-11-05 (user decision): an empty tree is a valid save now - users
    // map AND unmap here, so removing every row and submitting sends `[]`,
    // after a warning since it clears the whole company's mapping.
    // if (!editorTree.length) {
    //   notifyError('Add at least one mapping before submitting');
    //   return;
    // }
    if (!editorTree.length) {
      const confirmed = await checkForConfirmation({
        title: 'Remove all mappings?',
        msg: 'There are no rows, so saving will remove every dimension item mapping for the company.',
        isWarning: true,
        confirmButtonText: 'Yes, remove all'
      });
      if (!confirmed) return;
    }

    if (unselected.size) {
      notifyError('Every row needs a dimension item selected');
      return;
    }

    if (duplicates.size) {
      notifyError(
        'The same dimension item is mapped twice under the same parent'
      );
      return;
    }

    saveMapping(
      buildMappingPayload({ editorTree, dimensionFields, itemLookup })
    );
  };

  const columnCount = dimensionFields.length + 1; // dimensions + action
  const isBusy = saveInProgress || dimensionLoading || isTreeLoading;
  const rootDimensionLabel = dimensionFields[0]?.label ?? 'Dimension';

  const renderNodes = (nodes, depth, parentPath) => {
    /**
     * Items already taken by a SIBLING at this level. An item may appear once
     * per parent, so the exclusion set is scoped to the sibling group - the
     * same City is still selectable under a different Department.
     *
     * Built once per group here rather than per option: `nodes` is already in
     * hand, so this is one pass over the siblings, and react-select only calls
     * `isOptionDisabled` while a menu is actually open.
     */
    const takenBySiblings = new Set(
      (nodes ?? []).map((sibling) => sibling?.itemId).filter(Boolean)
    );

    return (nodes ?? []).map((node, index) => {
      const path = [...parentPath, index];
      const dimension = dimensionFields[depth];
      const isInvalid =
        unselected.has(node?.nodeId) || duplicates.has(node?.nodeId);
      // A child only exists one dimension deeper, so the deepest level has
      // nothing left to add.
      const canAddChild = depth + 1 < dimensionFields.length;
      const children = node?.[CHILDREN_KEY] ?? [];

      return (
        <Fragment key={node?.nodeId}>
          <tr
            style={
              isInvalid ? { background: 'rgba(220, 53, 69, 0.12)' } : undefined
            }>
            {dimensionFields.map((column, columnIndex) => (
              <td key={column?.id} style={{ minWidth: '13rem' }}>
                {/* A node occupies ONLY its own dimension's column - the same
                    layout the read-only tree on the list page uses. */}
                {columnIndex === depth && (
                  <div
                    style={{ paddingLeft: `${depth * INDENT_PER_LEVEL_PX}px` }}>
                    <Select
                      classNamePrefix="select"
                      styles={SELECT_STYLES}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                      options={optionsByDimensionId[dimension?.id] ?? []}
                      value={
                        (optionsByDimensionId[dimension?.id] ?? []).find(
                          (option) => option?.id === node?.itemId
                        ) ?? null
                      }
                      onChange={(option) => handleSelect(path, option)}
                      getOptionLabel={optionLabel}
                      getOptionValue={(option) => option?.id}
                      // Stops a duplicate being picked in the first place,
                      // instead of accepting it and reporting it afterwards.
                      // The row's OWN current value is never disabled, or it
                      // would grey out its own selection.
                      isOptionDisabled={(option) =>
                        option?.id !== node?.itemId &&
                        takenBySiblings.has(option?.id)
                      }
                      placeholder={`Select ${dimension?.label}`}
                      isClearable
                    />
                  </div>
                )}
              </td>
            ))}

            <td className="text-center align-middle" style={{ width: '7rem' }}>
              <div className="d-flex align-items-center justify-content-center gap-1">
                {canAddChild ? (
                  <Button
                    type="button"
                    className="p-0"
                    variant="none"
                    title={`Add ${dimensionFields[depth + 1]?.label}`}
                    onClick={() => handleAddChild(path)}>
                    <MdAddCircle size={26} style={{ color: 'green' }} />
                  </Button>
                ) : (
                  // Keeps the remove icon aligned across depths without adding
                  // a focusable dead stop to the tab order.
                  <span
                    aria-hidden="true"
                    style={{ display: 'inline-block', width: '26px' }}
                  />
                )}

                <Button
                  type="button"
                  className="p-0"
                  variant="none"
                  title="Remove this item and everything under it"
                  onClick={() => handleRemove(path)}>
                  <MdRemoveCircle size={26} style={{ color: 'red' }} />
                </Button>
              </div>
            </td>
          </tr>

          {renderNodes(children, depth + 1, path)}
        </Fragment>
      );
    });
  };

  if (!dimensionLoading && !dimensionFields.length) {
    return (
      <div className="text-center text-muted py-4 fst-italic">
        No company dimensions configured yet - set them up in Dimension Setup
        first.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="table-responsive">
        <Table bordered hover className="mb-2">
          <thead className="thead-primary">
            <tr>
              {dimensionFields.map((dimension) => (
                <th key={dimension?.id} style={{ minWidth: '13rem' }}>
                  {dimension?.label}
                </th>
              ))}
              <th className="text-center" style={{ width: '7rem' }}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {editorTree.length ? (
              renderNodes(editorTree, 0, [])
            ) : (
              <tr>
                <td
                  colSpan={columnCount}
                  className="text-center text-muted py-3">
                  No mapping yet - use the button below to add a{' '}
                  {rootDimensionLabel}.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>

      <div className="d-flex align-items-center justify-content-between gap-3">
        <Button
          type="button"
          variant="outline-primary"
          size="sm"
          onClick={handleAddRoot}>
          <MdAddCircle size={18} className="me-1" />
          Add {rootDimensionLabel}
        </Button>

        <div className="d-flex align-items-center gap-3">
          <Button
            type="button"
            variant="danger"
            onClick={handleReset}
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
