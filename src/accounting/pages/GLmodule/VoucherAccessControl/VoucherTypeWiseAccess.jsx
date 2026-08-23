import { useEffect, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdModeEditOutline } from 'react-icons/md';

import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useGET from '@accounting/hooks/use-get.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifyInfo, notifySuccess } from '@accounting/utils/customToast';

import { diffSelection, grantedIdsOf } from './glAccessDelta';

/**
 * Voucher Type Wise access control.
 *
 * Pick a voucher type -> GetGlByVoucherType returns EVERY GL with a `mapped`
 * flag, not just the mapped ones. The two modes differ only in which of those
 * rows are shown and whether the checkbox is live:
 *
 *   view mode - mapped rows only, checkbox checked and disabled
 *   edit mode - all rows, checkbox interactive
 *
 * Save sends only what actually changed (see buildChangePayload), because
 * UpdateGlByVoucherType takes a delta - `mappedGlIds` / `unmappedGlIds` - not
 * the full desired state. Sending every checked id would re-map rows that were
 * already mapped.
 */

/**
 * Names the shared delta for this endpoint's contract.
 *
 * UpdateGlByVoucherType calls the two sides `mappedGlIds` / `unmappedGlIds`;
 * the Role tab calls the same transitions something else again, which is why
 * the diff itself lives in glAccessDelta.js and only the naming is per-tab.
 */
export const buildChangePayload = (glList = [], checkedIds = new Set()) => {
  const { added, removed } = diffSelection(glList, checkedIds, 'mapped');
  return { mappedGlIds: added, unmappedGlIds: removed };
};

const VoucherTypeWiseAccess = () => {
  const { DOCUMENT_TYPES_DD, GetGlByVoucherType, UpdateGlByVoucherType } = API;

  const { hasUpdatePermission } = useAccessPermission();

  const [isEditMode, setIsEditMode] = useState(false);
  const [checkedGlIds, setCheckedGlIds] = useState(new Set());

  const {
    control,
    watch,
    formState: { errors }
  } = useForm({ defaultValues: { voucherCategoryId: null } });

  const voucherCategoryId = watch('voucherCategoryId');

  const { data: { data: voucherTypes = [] } = {} } = useGET(DOCUMENT_TYPES_DD);

  // isFetching, not isLoading: with `enabled` false and nothing cached, React
  // Query v4 leaves isLoading true forever, so the table would sit in a
  // skeleton before any voucher type is picked.
  const {
    data: glResponse,
    isFetching,
    refetch
  } = useGET(
    GetGlByVoucherType,
    { voucherCategoryId },
    !!voucherCategoryId,
    true
  );

  const glList = useMemo(() => glResponse?.data ?? [], [glResponse]);

  const mappedGls = useMemo(() => glList.filter((gl) => gl?.mapped), [glList]);

  // Leaving edit mode is always a full reset back to what the server says, so
  // a cancelled edit can never leak into the next voucher type.
  const exitEditMode = () => {
    setIsEditMode(false);
    setCheckedGlIds(new Set());
  };

  // Switching voucher type mid-edit would silently discard the pending
  // selection, so the dropdown is disabled while editing (below) - this only
  // covers the selection being cleared some other way.
  useEffect(() => {
    exitEditMode();
  }, [voucherCategoryId]);

  const enterEditMode = () => {
    setCheckedGlIds(new Set(grantedIdsOf(glList, 'mapped')));
    setIsEditMode(true);
  };

  const toggleGl = (glId) => {
    setCheckedGlIds((prev) => {
      const next = new Set(prev);
      if (next.has(glId)) next.delete(glId);
      else next.add(glId);
      return next;
    });
  };

  const onUpdateSuccess = (message) => {
    notifySuccess(message);
    exitEditMode();
    refetch();
  };

  const { mutate: updateMapping, isLoading: isUpdating } = usePut(
    UpdateGlByVoucherType,
    onUpdateSuccess
  );

  const { mappedGlIds, unmappedGlIds } = useMemo(
    () => buildChangePayload(glList, checkedGlIds),
    [glList, checkedGlIds]
  );

  const hasChanges = mappedGlIds.length > 0 || unmappedGlIds.length > 0;

  const handleSave = () => {
    if (!hasChanges) {
      notifyInfo('No changes to save.');
      return;
    }

    updateMapping({ voucherCategoryId, mappedGlIds, unmappedGlIds });
  };

  const rows = isEditMode ? glList : mappedGls;

  const allChecked = glList.length > 0 && checkedGlIds.size === glList.length;

  const toggleAll = () => {
    setCheckedGlIds(
      allChecked ? new Set() : new Set(glList.map((gl) => gl.id))
    );
  };

  const headings = [
    {
      label: isEditMode ? (
        <input
          type="checkbox"
          className="form-check-input"
          checked={allChecked}
          onChange={toggleAll}
          title="Select all"
          aria-label="Select all GL accounts"
        />
      ) : (
        ''
      ),
      key: 'id',
      className: 'text-center',
      style: { width: '3rem' },
      render: (_value, item) => (
        <input
          type="checkbox"
          className="form-check-input"
          // View mode shows only mapped rows, so the box is always ticked and
          // inert - it reads as "this GL is mapped", not as a control.
          checked={isEditMode ? checkedGlIds.has(item?.id) : true}
          disabled={!isEditMode}
          onChange={() => toggleGl(item?.id)}
          aria-label={`Map ${item?.name}`}
        />
      )
    },
    { label: 'GL Name', key: 'name' },
    { label: 'Account Code', key: 'accountCode' },
    { label: 'Account No', key: 'accountNo' },
    { label: 'Account Type', key: 'accTypeName', className: 'text-center' }
  ];

  return (
    <>
      <Row className="align-items-end mb-3">
        <Col md={4}>
          <CommonInputFields
            control={control}
            errors={errors}
            label="Voucher Type"
            name="voucherCategoryId"
            type="searchableDropdown"
            options={voucherTypes}
            placeholder="Select Voucher Type"
            isClearable={true}
            // Locked while editing: changing it would drop the pending
            // selection with no way to get it back.
            readOnly={isEditMode}
          />
        </Col>

        <Col md={8} className="text-end">
          {voucherCategoryId && !isEditMode && hasUpdatePermission && (
            <Button
              variant="warning"
              onClick={enterEditMode}
              disabled={isFetching}>
              <MdModeEditOutline className="me-1" />
              Edit
            </Button>
          )}

          {isEditMode && (
            <>
              <Button
                variant="danger"
                className="me-2"
                onClick={exitEditMode}
                disabled={isUpdating}>
                Cancel
              </Button>
              <Button
                variant="success"
                onClick={handleSave}
                disabled={isUpdating || !hasChanges}>
                {isUpdating ? 'Saving...' : 'Save'}
              </Button>
            </>
          )}
        </Col>
      </Row>

      {voucherCategoryId ? (
        <CommonTable
          headings={headings}
          data={rows}
          isLoading={isFetching}
          disablePagination={true}
          enableSearch={true}
          page={1}
          size={rows?.length || 1}
        />
      ) : (
        <div className="text-center text-muted py-5">
          Select a voucher type to view its mapped GL accounts.
        </div>
      )}
    </>
  );
};

export default VoucherTypeWiseAccess;
