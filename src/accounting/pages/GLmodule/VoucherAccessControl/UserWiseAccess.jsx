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
 * User Wise access control.
 *
 * The narrowest of the three tabs: voucher type -> role -> user, all three
 * required, because the question is "within this role on this voucher type,
 * what may this particular user reach".
 *
 * GetGlByRoleForUser mirrors the Role tab's response with ONE naming
 * difference worth watching: the split flag is `isMapped` here, where the Role
 * endpoint calls it `mapped`. Same meaning, different key - see
 * SPLIT_FLAG_KEY below.
 */

/**
 * The Role endpoint returns `mapped`; this one returns `isMapped`.
 *
 * Pinned to a named constant rather than inlined so the discrepancy is
 * impossible to miss when copying this file - reading the wrong key silently
 * puts EVERY row in the "not mapped" bucket (undefined is falsy), which still
 * renders and still submits, just against the wrong pair of payload arrays.
 */
export const SPLIT_FLAG_KEY = 'isMapped';

/**
 * Bucket by `isMapped`, then diff each bucket on `hasAccess`.
 *
 * Same four-way shape as the Role tab, different payload names: this endpoint
 * inherits from the ROLE rather than from the voucher type.
 */
export const buildUserChangePayload = (glList = [], checkedIds = new Set()) => {
  const rows = glList ?? [];

  const fromRole = diffSelection(
    rows.filter((gl) => gl?.[SPLIT_FLAG_KEY]),
    checkedIds,
    'hasAccess'
  );
  const fromChartOfAccount = diffSelection(
    rows.filter((gl) => !gl?.[SPLIT_FLAG_KEY]),
    checkedIds,
    'hasAccess'
  );

  return {
    addedFromRole: fromRole.added,
    removedFromRole: fromRole.removed,
    addedFromChartOfAccount: fromChartOfAccount.added,
    removedFromChartOfAccount: fromChartOfAccount.removed
  };
};

const UserWiseAccess = () => {
  const {
    DOCUMENT_TYPES_DD,
    HasGlMappedForVoucherType,
    GetDropdownForUsers,
    GetGlByRoleForUser,
    UpdateGlByRoleForUser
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
    defaultValues: { voucherCategoryId: null, roleId: null, userId: null }
  });

  const voucherCategoryId = watch('voucherCategoryId');
  const roleId = watch('roleId');
  const userId = watch('userId');

  const { data: { data: voucherTypes = [] } = {} } = useGET(DOCUMENT_TYPES_DD);

  // Does the selected voucher type have any GL mapped to it at all? If not,
  // there's nothing for a role/user to be granted access to, so both fields
  // get disabled. Keyed on voucherCategoryId alone, same as the Role Wise
  // tab's identical check - picking the same voucher type there reuses this
  // cached answer instead of firing a second request.
  const { data: mappingCheck, isFetching: isCheckingMapping } = useGET(
    HasGlMappedForVoucherType,
    { voucherCategoryId },
    !!voucherCategoryId
  );
  // undefined (no voucher type yet, or still checking) must NOT disable -
  // only an explicit false should.
  const hasNoGlMapping = mappingCheck?.data === false;

  // A role/user picked under a voucher type that turns out to have no
  // mapping isn't a valid selection - drop both so the fields don't sit
  // disabled while still showing a stale choice.
  useEffect(() => {
    if (hasNoGlMapping) {
      setValue('roleId', null);
      setValue('userId', null);
    }
  }, [hasNoGlMapping]);

  // Users are scoped to the selected role, so the list is both filtered by
  // roleId and gated on it - fetching unfiltered first would briefly offer
  // users who are not in the role and are therefore not valid choices here.
  const { data: { data: usersData = [] } = {} } = useGET(
    GetDropdownForUsers,
    { roleId },
    !!roleId
  );

  // User ids can come back numeric while the payload wants a string id, so
  // they are normalised here rather than at submit time.
  const userDropDown = useMemo(
    () =>
      usersData?.map((item) => ({
        name: item?.name,
        id: item?.id?.toString()
      })) ?? [],
    [usersData]
  );

  // Roles live on the auth service, not the accounting base URL, so this is a
  // direct authAxiosInstance call rather than useGET.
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

  const canFetch = !!voucherCategoryId && !!roleId && !!userId;

  // isFetching, not isLoading: React Query v4 leaves isLoading true forever on
  // a disabled query with nothing cached.
  const {
    data: glResponse,
    isFetching,
    refetch
  } = useGET(
    GetGlByRoleForUser,
    { voucherCategoryId, roleId, userId },
    canFetch,
    true
  );

  const glList = useMemo(() => glResponse?.data ?? [], [glResponse]);

  const roleGls = useMemo(
    () => glList.filter((gl) => gl?.[SPLIT_FLAG_KEY]),
    [glList]
  );
  const otherGls = useMemo(
    () => glList.filter((gl) => !gl?.[SPLIT_FLAG_KEY]),
    [glList]
  );

  const exitEditMode = () => {
    setIsEditMode(false);
    setCheckedGlIds(new Set());
  };

  // Any of the three selectors changing invalidates the working set.
  useEffect(() => {
    exitEditMode();
  }, [voucherCategoryId, roleId, userId]);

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
    UpdateGlByRoleForUser,
    onUpdateSuccess
  );

  const changePayload = useMemo(
    () => buildUserChangePayload(glList, checkedGlIds),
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

    updateMapping({ voucherCategoryId, roleId, userId, ...changePayload });
  };

  return (
    <>
      <Row className="align-items-end mb-3">
        <Col md={3}>
          <CommonInputFields
            control={control}
            errors={errors}
            label="Voucher Type"
            name="voucherCategoryId"
            type="searchableDropdown"
            options={voucherTypes}
            placeholder="Select Type"
            isClearable={true}
            readOnly={isEditMode}
          />
        </Col>

        <Col md={3}>
          <CommonInputFields
            control={control}
            errors={errors}
            label="Role"
            name="roleId"
            type="searchableDropdown"
            options={availableRoles}
            placeholder="Select Role"
            isClearable={true}
            // Also locked while the mapping check is in flight or once it
            // comes back false - there's nothing to grant access to.
            readOnly={isEditMode || isCheckingMapping || hasNoGlMapping}
            // A user chosen under the previous role is not necessarily in the
            // new one, and clearing the role leaves no valid user at all - so
            // the dependent field is reset on every role change, including
            // when it is cleared (onChangeHandler fires with null then too).
            onChangeHandler={() => setValue('userId', null)}
          />
        </Col>

        <Col md={3}>
          <CommonInputFields
            control={control}
            errors={errors}
            label="User"
            name="userId"
            type="searchableDropdown"
            options={userDropDown}
            placeholder={roleId ? 'Select User' : 'Select a role first'}
            isClearable={true}
            // Disabled until a role is picked (the list is role-scoped), while
            // editing - changing any selector would drop the pending selection
            // with no way to recover it - and while the mapping check is in
            // flight or once it comes back false.
            readOnly={
              isEditMode || !roleId || isCheckingMapping || hasNoGlMapping
            }
          />
        </Col>

        <Col md={3} className="text-end">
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
            { key: 'role', title: 'COA from Role', rows: roleGls },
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
            : 'Select a voucher type, a role and a user to view GL access.'}
        </div>
      )}
    </>
  );
};

export default UserWiseAccess;
