import { useEffect, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdModeEditOutline } from 'react-icons/md';

import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useGET from '@accounting/hooks/use-get.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import authAxiosInstance from '@accounting/utils/authAxiosInstance';
import { notifyInfo, notifySuccess } from '@accounting/utils/customToast';

import AccessBucketTables from './AccessBucketTables';
import { diffSelection, grantedIdsOf } from './glAccessDelta';

/**
 * Role Wise access control.
 *
 * Needs BOTH a voucher type and a role before it can fetch - the question it
 * answers is "which GLs may this role touch on this voucher type", so neither
 * half is meaningful alone.
 *
 * GetGlByVoucherTypeForRole returns every GL with two independent flags:
 *
 *   mapped    - is this GL attached to the voucher type at all? Splits the
 *               rows into the two side-by-side tables. NOT editable here;
 *               that is the Voucher Type tab's job.
 *   hasAccess - does this role have access to it? This is what the checkboxes
 *               edit, and what the delta is computed from.
 *
 * The two tables exist because the update endpoint keeps the buckets separate
 * (`...FromVoucherType` vs `...FromChartOfAccount`), so which table a row was
 * in decides which pair of arrays its id lands in.
 */

/**
 * Bucket the rows by `mapped`, then diff each bucket on `hasAccess`.
 *
 * Exported so the four-way split can be checked apart from the component - it
 * is the whole contract with UpdateGlByVoucherTypeForRole, and getting a row
 * into the wrong pair would grant access against the wrong source.
 */
export const buildRoleChangePayload = (glList = [], checkedIds = new Set()) => {
  const rows = glList ?? [];

  const fromVoucherType = diffSelection(
    rows.filter((gl) => gl?.mapped),
    checkedIds,
    'hasAccess'
  );
  const fromChartOfAccount = diffSelection(
    rows.filter((gl) => !gl?.mapped),
    checkedIds,
    'hasAccess'
  );

  return {
    addedFromVoucherType: fromVoucherType.added,
    removedFromVoucherType: fromVoucherType.removed,
    addedFromChartOfAccount: fromChartOfAccount.added,
    removedFromChartOfAccount: fromChartOfAccount.removed
  };
};

const RoleWiseAccess = () => {
  const {
    DOCUMENT_TYPES_DD,
    HasGlMappedForVoucherType,
    GetGlByVoucherTypeForRole,
    UpdateGlByVoucherTypeForRole
  } = API;

  const { hasUpdatePermission } = useAccessPermission();

  const [isEditMode, setIsEditMode] = useState(false);
  const [checkedGlIds, setCheckedGlIds] = useState(new Set());
  const [availableRoles, setAvailableRoles] = useState([]);

  const {
    control,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: { voucherCategoryId: null, roleId: null }
  });

  const voucherCategoryId = watch('voucherCategoryId');
  const roleId = watch('roleId');

  const { data: { data: voucherTypes = [] } = {} } = useGET(DOCUMENT_TYPES_DD);

  // Does the selected voucher type have any GL mapped to it at all? If not,
  // there's nothing for a role to be granted access to, so Role gets disabled.
  // Keyed on voucherCategoryId alone, same as the User Wise tab's identical
  // check - picking the same voucher type there reuses this cached answer
  // instead of firing a second request for something that can't have changed.
  const { data: mappingCheck, isFetching: isCheckingMapping } = useGET(
    HasGlMappedForVoucherType,
    { voucherCategoryId },
    !!voucherCategoryId
  );
  // undefined (no voucher type yet, or still checking) must NOT disable -
  // only an explicit false should.
  const hasNoGlMapping = mappingCheck?.data === false;

  // A role picked under a voucher type that turns out to have no mapping
  // isn't a valid selection - drop it so the field doesn't sit disabled while
  // still showing a stale choice, and so the GL fetch below doesn't fire.
  useEffect(() => {
    if (hasNoGlMapping) setValue('roleId', null);
  }, [hasNoGlMapping]);

  // Roles come from the auth service, not the accounting one, so this is a
  // direct authAxiosInstance call rather than useGET (which is bound to the
  // accounting base URL) - same approach the old mapping page used.
  useEffect(() => {
    const fetchExistingRoles = async () => {
      try {
        const response = await authAxiosInstance.get(
          `/api/Role/DropdownForRoles`
        );
        setAvailableRoles(response?.data?.data ?? []);
      } catch (error) {
        console.error('Error fetching existing roles:', error);
      }
    };

    fetchExistingRoles();
  }, []);

  const canFetch = !!voucherCategoryId && !!roleId;

  // isFetching, not isLoading: a disabled React Query v4 query with nothing
  // cached reports isLoading true forever, which would show a skeleton before
  // both selectors are filled.
  const {
    data: glResponse,
    isFetching,
    refetch
  } = useGET(
    GetGlByVoucherTypeForRole,
    { voucherCategoryId, roleId },
    canFetch,
    true
  );

  const glList = useMemo(() => glResponse?.data ?? [], [glResponse]);

  const voucherTypeGls = useMemo(
    () => glList.filter((gl) => gl?.mapped),
    [glList]
  );
  const otherGls = useMemo(() => glList.filter((gl) => !gl?.mapped), [glList]);

  const exitEditMode = () => {
    setIsEditMode(false);
    setCheckedGlIds(new Set());
  };

  // Either selector changing invalidates the whole working set.
  useEffect(() => {
    exitEditMode();
  }, [voucherCategoryId, roleId]);

  const enterEditMode = () => {
    setCheckedGlIds(new Set(grantedIdsOf(glList, 'hasAccess')));
    setIsEditMode(true);
  };

  const onUpdateSuccess = (message) => {
    notifySuccess(message);
    exitEditMode();
    refetch();
  };

  const { mutate: updateMapping, isLoading: isUpdating } = usePut(
    UpdateGlByVoucherTypeForRole,
    onUpdateSuccess
  );

  const changePayload = useMemo(
    () => buildRoleChangePayload(glList, checkedGlIds),
    [glList, checkedGlIds]
  );

  const hasChanges = Object.values(changePayload).some(
    (ids) => ids?.length > 0
  );

  const handleSave = () => {
    if (!hasChanges) {
      notifyInfo('No changes to save.');
      return;
    }

    updateMapping({ voucherCategoryId, roleId, ...changePayload });
  };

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
            readOnly={isEditMode}
          />
        </Col>

        <Col md={4}>
          <CommonInputFields
            control={control}
            errors={errors}
            label="Role"
            name="roleId"
            type="searchableDropdown"
            options={availableRoles}
            placeholder="Select Role"
            isClearable={true}
            // Locked while editing for the same reason as the voucher type:
            // changing it would drop the pending selection. Also locked while
            // the mapping check is in flight or once it comes back false -
            // there's nothing to grant access to.
            readOnly={isEditMode || isCheckingMapping || hasNoGlMapping}
          />
        </Col>

        <Col md={4} className="text-end">
          {canFetch && !isEditMode && hasUpdatePermission && (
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

      {canFetch ? (
        <AccessBucketTables
          buckets={[
            {
              key: 'voucherType',
              title: 'COA from Voucher Type',
              rows: voucherTypeGls
            },
            { key: 'other', title: 'Other COA', rows: otherGls }
          ]}
          isEditMode={isEditMode}
          checkedGlIds={checkedGlIds}
          setCheckedGlIds={setCheckedGlIds}
          isFetching={isFetching}
        />
      ) : (
        <div className="text-center text-muted py-5">
          {hasNoGlMapping
            ? 'No GL mapped for this voucher type.'
            : 'Select both a voucher type and a role to view GL access.'}
        </div>
      )}
    </>
  );
};

export default RoleWiseAccess;
