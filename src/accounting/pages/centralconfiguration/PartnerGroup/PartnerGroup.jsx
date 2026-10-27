// --- third-party packages ---
import { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import useLazyGet from '@accounting/hooks/use-lazy-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';

// --- local ---
import {
  EMPTY_VALUES,
  PARTNER_GROUP_LIST_HEADINGS,
  PARTNER_GROUP_SEARCH_FIELDS,
  getPartnerGroupInfoFields
} from './partnerGroupSetup.constants';
import partnerGroupValidationSchema from './partnerGroupValidationSchema';

const PartnerGroup = () => {
  const { CONFIG_TITLE_TXT, PARTNER_GROUP, PARTNER_GROUP_LIST } =
    BREADCRUMB_TEXT.config;

  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const location = useLocation();
  const navigate = useNavigate();

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const canOpenForm = hasAddPermission || hasUpdatePermission;

  // Partner Type options load only once the modal is actually open - not on
  // page render, but still available immediately for both Add and Edit
  // (rather than waiting on a dropdown click), so an edited record's Partner
  // Type label is never blank.
  const { data: { data: partnerTypeOptions = [] } = {} } = useGET(
    API.RECON_GL_FOR_DD,
    null,
    hasViewPermission && isAdd
  );

  // `useForm` lives here at the top level, outside the modal's conditional
  // render, so it never unmounts when the modal closes - whatever the user
  // typed/selected persists in RHF's internal state. The `values` option only
  // re-syncs the form when ITS OWN computed value changes; two back-to-back
  // Add sessions both resolve to the very same `EMPTY_VALUES` reference, so
  // RHF sees "nothing changed" and never resets - leaving stale field values
  // visible the next time the modal opens. Force a real reset on every close.
  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
    reset(EMPTY_VALUES);
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    getValues,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(partnerGroupValidationSchema),
    defaultValues: EMPTY_VALUES,
    values: isEmptyObject(editableItem)
      ? EMPTY_VALUES
      : {
          name: editableItem?.name ?? '',
          groupCode: editableItem?.groupCode ?? editableItem?.partnerCode ?? '',
          partnerType: editableItem?.partnerType ?? '',
          parentGroupId: editableItem?.parentGroupId ?? null
        }
  });

  // Suggested code for a NEW group. The query is never auto-enabled: it is
  // refetched explicitly each time the Add modal opens, so a code taken by the
  // previous save is never offered again from a cached response.
  const { refetch: refetchGeneratedCode } = useGET(
    API.PARTNER_GROUP_GENERATE_CODE,
    null,
    false
  );

  // The field stays an ordinary editable input - this only pre-fills it, and
  // only while it is still empty so a fast typist is never overwritten.
  useEffect(() => {
    if (!isAdd || isUpdating || !hasAddPermission) return;

    refetchGeneratedCode().then(({ data: res }) => {
      const code = res?.data?.partnerGroupCode;
      if (code && !getValues('groupCode')) {
        setValue('groupCode', code, { shouldDirty: true });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdd, isUpdating]);

  // Parent candidates are scoped to the chosen Partner Type - a customer group
  // can't sit under a supplier group. `partnerType` is part of the query key, so
  // React Query refetches (and caches) per type on its own.
  const selectedPartnerType = watch('partnerType');

  const {
    data: { data: parentGroupOptions = [] } = {},
    refetch: refetchParentGroups
  } = useGET(
    API.PARTNER_GROUP_DROPDOWN,
    { partnerType: selectedPartnerType },
    canOpenForm && Boolean(selectedPartnerType)
  );

  // Every saved group becomes a candidate parent, so this list goes stale the
  // moment one is added, renamed or deleted. Refreshed whenever a Partner Type
  // becomes selected (covers both a user picking one in Add mode, and the form
  // hydrating with an existing value in Edit mode) - never fires with no type
  // selected, since the query itself stays disabled (`Boolean(selectedPartnerType)`
  // above) until then.
  useEffect(() => {
    if (canOpenForm && selectedPartnerType) refetchParentGroups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPartnerType]);

  const openModal = () => setIsAdd(true);

  const handleEdit = (item) => {
    setIsUpdating(true);
    setEditableItem(item);
    openModal();
  };

  const handleAddBtn = () => openModal();

  // "Create and Edit" on the Supplier/Customer Group field navigates here
  // with the newly-created group's id in router state. Fetch the full
  // record by id and open the same edit modal a row-level Edit click would,
  // then clear the router state so a refresh/back doesn't reopen it.
  //
  // Captured into its own local state ONCE at mount, rather than read live
  // from location.state on every render - the state-clearing effect below
  // flips location.state to null as soon as it runs (immediately on mount,
  // well before the fetch resolves), which would otherwise change
  // useLazyGet's query key mid-flight (id -> null) and disable the query,
  // orphaning the in-flight request under a query key nothing reads from
  // anymore.
  const [pendingGroupId, setPendingGroupId] = useState(
    location.state?.openEditForGroupId ?? null
  );

  // Whatever route sent us here (e.g. Supplier/Customer) - captured once at
  // mount for the same reason as pendingGroupId above: the state-clearing
  // effect below wipes location.state right after mount, so a value read
  // live from it would disappear before the back arrow ever got a chance to
  // use it.
  const [pendingBackRoute] = useState(location.state?.from ?? null);

  useEffect(() => {
    if (location.state?.openEditForGroupId || location.state?.from) {
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { data: pendingGroupData } = useLazyGet(
    pendingGroupId ? `${API.PARTNER_GROUP_GET_BY_ID}/${pendingGroupId}` : null,
    pendingGroupId
  );

  useEffect(() => {
    if (pendingGroupId && pendingGroupData?.data) {
      handleEdit(pendingGroupData.data);
      setPendingGroupId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingGroupData]);

  // Switching Partner Type invalidates whatever parent was chosen - it belonged
  // to the previous type's list. Wired to the field's own onChangeHandler, which
  // fires ONLY on real user selection: an effect on `selectedPartnerType` would
  // also run during edit-mode hydration and wipe the saved parent before it
  // could ever be seen.
  const handlePartnerTypeChange = () => {
    setValue('parentGroupId', null, { shouldDirty: true });
  };

  const fnClear = () => reset();

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  const { mutate: addPartnerGroup, isLoading: addInProgress } = usePost(
    API.ADD_PARTNER_GROUP,
    onSuccess
  );

  const { mutate: updatePartnerGroup, isLoading: updateInProgress } = usePut(
    API.UPDATE_PARTNER_GROUP,
    onSuccess
  );

  const { mutate: deletePartnerGroup } = useDelete(
    API.DEL_PARTNER_GROUP,
    onSuccess
  );

  const handleDelete = (item) => {
    const id = item?.id;
    if (!id) return;

    deleteConfirmation().then((result) => {
      if (result.isConfirmed) deletePartnerGroup(id);
    });
  };

  const onSubmit = (data) => {
    const payload = {
      name: data?.name?.trim(),
      groupCode: data?.groupCode?.trim(),
      partnerType: Number(data?.partnerType),
      // id-key convention: never submit '' - either the selected id or null.
      parentGroupId: data?.parentGroupId || null
    };

    if (isUpdating) {
      updatePartnerGroup({ id: editableItem?.id, ...payload });
    } else {
      addPartnerGroup(payload);
    }
  };

  const partnerGroupInfoFields = getPartnerGroupInfoFields({
    partnerTypeOptions,
    parentGroupOptions,
    excludeGroupId: editableItem?.id,
    onPartnerTypeChange: handlePartnerTypeChange,
    hasPartnerType: Boolean(selectedPartnerType)
  });

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  // Force page 1 while a filter is applied - otherwise a search made from
  // page 3 asks the API for page 3 of a much shorter result set.
  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.PARTNER_GROUP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const inProgress = addInProgress || updateInProgress;

  return (
    <>
      <AccPageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu={PARTNER_GROUP}
        isBack={!!pendingBackRoute}
        isBackCallback={
          pendingBackRoute ? () => navigate(pendingBackRoute) : null
        }
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={PARTNER_GROUP_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && canOpenForm && (
              // Title and the close (X) button come from CommonModal itself -
              // no hand-rolled header row needed.
              <CommonModal
                show={true}
                onClose={modalClose}
                showCloseButton
                title={`${isUpdating ? 'Update' : 'Add'} Partner Group`}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  {partnerGroupInfoFields.map((field) => (
                    <CommonInputFields
                      key={field.name}
                      control={control}
                      errors={errors}
                      {...field}
                    />
                  ))}

                  <div className="d-flex justify-content-end gap-3 mt-4">
                    <Button
                      type="reset"
                      variant="danger"
                      onClick={fnClear}
                      disabled={inProgress || !isDirty}>
                      Reset
                    </Button>

                    <Button
                      type="submit"
                      variant="success"
                      disabled={inProgress || !isDirty}>
                      {isUpdating ? 'Update' : 'Save'}
                    </Button>
                  </div>
                </form>
              </CommonModal>
            )}

            {/*...................... Filter Component ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={PARTNER_GROUP_SEARCH_FIELDS}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={PARTNER_GROUP_LIST_HEADINGS}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PartnerGroup;
