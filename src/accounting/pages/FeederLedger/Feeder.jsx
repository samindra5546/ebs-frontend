// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonModal from '@accounting/components/common/CommonModal';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useDelete from '@accounting/hooks/use-delete';
// import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import useListExcelExport from '@accounting/hooks/useListExcelExport';
import useSuggestedCode from '@accounting/hooks/useSuggestedCode';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { postingKeyTypes } from '@accounting/utils/constants';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import {
  buildFeederColumns,
  buildFeederFormSections,
  buildFeederSearchFields,
  FEEDER_RECON_GL_FOR,
  feederInitialValues,
  // toFeederExportFilter,
  toFeederFormValues,
  toFeederPayload
} from './feederConfig';
import FeederFormModal from './FeederFormModal';
import feederValidationSchema from './feederValidationSchema';
import FeederViewModal from './FeederViewModal';

const Feeder = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDownloadPermission
  } = useAccessPermission();

  const { TITLE_TEXT, FEEDER_TITLE_TEXT, FEEDER_LIST } = BREADCRUMB_TEXT.feeder;

  const [isAdd, setIsAdd] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isView, setIsView] = useState(false);
  const [selectedFeeder, setSelectedFeeder] = useState(null);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);
  // A new search starts from page 1. Shared by the list and the export.
  const pageNumber = isSearching ? 1 : page;
  const activeBranch = getActiveBranch();

  // ------------------------------ queries ------------------------------
  const { data, isLoading, refetch } = useGET(
    `${API.GET_LIST_FEEDER}?PageNumber=${pageNumber}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Recon GLs a feeder may be mapped to. Only fetched while the modal is open.
  const { data: reconGLList } = useGET(
    API.SP_CODE_DD,
    {
      reconGLFor: FEEDER_RECON_GL_FOR,
      branchIds: activeBranch?.branchId ?? null
    },
    isAdd
  );

  const reconGlOptions = useMemo(
    () =>
      reconGLList?.data?.map((item) => ({
        label: `(${item?.code}) ${item?.name}`,
        value: item?.id
      })) ?? [],
    [reconGLList]
  );

  const { data: groupDropDown, refetch: refetchGroupsDropDown } = useGET(
    API.PARTNER_GROUP_DROPDOWN,
    { partnerType: postingKeyTypes.Feeder },
    // Also feeds the filter panel's Group field.
    isAdd || searchLayout
  );

  const groupOptions = useMemo(
    () =>
      groupDropDown?.data?.map((group) => ({
        value: group?.id,
        label: group?.groupCode
          ? `${group?.name} (${group?.groupCode})`
          : group?.name
      })) ?? [],
    [groupDropDown]
  );

  // ------------------------------ form ------------------------------
  // Hydrated straight from the clicked row - the documented Feeder surface has
  // no by-id Get, unlike Employee. If a GetAll row turns out not to carry the
  // recon GL map, this is where a `useLazyGet(API.GET_FEEDER/...)` slots in.
  const formValues = useMemo(
    () =>
      isUpdating && selectedFeeder
        ? toFeederFormValues(selectedFeeder)
        : feederInitialValues,
    [isUpdating, selectedFeeder]
  );

  const {
    handleSubmit,
    reset,
    control,
    resetField,
    setValue,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(feederValidationSchema),
    defaultValues: feederInitialValues,
    values: formValues
  });

  // Add mode only: pre-fill Feeder Code with the backend's suggestion. It
  // stays editable - see useSuggestedCode. The endpoint is not live on dev
  // yet (see API.GENERATE_FEEDER_CODE); until it is, the code starts empty.
  const { applySuggestion: applySuggestedCode } = useSuggestedCode({
    endpoint: API.GENERATE_FEEDER_CODE,
    responseKey: 'feederCode',
    fieldName: 'feederCode',
    enabled: isAdd && !isUpdating,
    getValues,
    setValue
  });

  // ------------------------------ mutations ------------------------------
  const onSuccess = (message) => {
    closeModals();
    notifySuccess(message);
    refetch();
  };

  const { mutate: addFeeder, isLoading: addInProgress } = usePost(
    API.ADD_FEEDER,
    onSuccess
  );

  const { mutate: updateFeeder, isLoading: updateInProgress } = usePut(
    API.UPDATE_FEEDER,
    onSuccess
  );

  const { mutate: deleteFeeder } = useDelete(API.DELETE_FEEDER, onSuccess);

  // Same filter and page as the list, so the file matches what is on screen.
  // const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  // const handleExport = () =>
  //   downloadExcel(
  //     API.FEEDER_EXPORT,
  //     toFeederExportFilter(searchValues, { pageNumber, pageSize: size }),
  //     'Feeder'
  //   );

  const pendingGroupActionRef = useRef('select');
  const [showCreateAndEditConfirm, setShowCreateAndEditConfirm] =
    useState(false);
  const [pendingGroupName, setPendingGroupName] = useState('');

  const onGroupCreateSuccess = (message, data) => {
    notifySuccess(message);
    // The stored code was just used - get the next one for another create.
    generatedGroupCodeRef.current = '';
    loadGroupCode();
    refetchGroupsDropDown();

    if (pendingGroupActionRef.current === 'createAndEdit') {
      pendingGroupActionRef.current = 'select';
      if (data?.id) {
        navigate('/partner-group', {
          state: { openEditForGroupId: data.id, from: location.pathname }
        });
      }
      return;
    }

    if (data?.id)
      setValue('groupId', data.id, { shouldDirty: true, shouldValidate: true });
  };

  const { mutate: addPartnerGroup, isLoading: addGroupInProgress } = usePost(
    API.ADD_PARTNER_GROUP,
    onGroupCreateSuccess
  );

  // Every new group needs a backend-generated code (sent as `groupCode`).
  // It is requested when the add form opens and held in a temp ref (not
  // state - nothing renders it). A code is consumed by a successful create,
  // so the ref is refilled after each one.
  const generatedGroupCodeRef = useRef('');
  const { refetch: refetchGeneratedGroupCode } = useGET(
    API.PARTNER_GROUP_GENERATE_CODE,
    null,
    false
  );

  const loadGroupCode = async () => {
    const { data: res } = await refetchGeneratedGroupCode();
    generatedGroupCodeRef.current =
      res?.data?.partnerGroupCode ?? res?.partnerGroupCode ?? '';
    return generatedGroupCodeRef.current;
  };

  useEffect(() => {
    if (!isAdd || isUpdating) return;
    generatedGroupCodeRef.current = '';
    loadGroupCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdd, isUpdating]);

  const createPartnerGroup = async (name) => {
    // Normally already loaded on open; fetch now only if that has not landed.
    const groupCode = generatedGroupCodeRef.current || (await loadGroupCode());

    if (!groupCode) {
      pendingGroupActionRef.current = 'select';
      notifyError('Could not generate a group code. Please try again.');
      return;
    }

    addPartnerGroup({
      name,
      groupCode,
      partnerType: postingKeyTypes.Feeder,
      parentGroupId: null
    });
  };

  const handleCreateGroup = (inputValue) => {
    const name = inputValue?.trim();
    if (!name || addGroupInProgress) return;

    pendingGroupActionRef.current = 'select';
    createPartnerGroup(name);
  };

  const handleCreateAndEditGroup = (inputValue) => {
    const name = inputValue?.trim();
    if (!name || addGroupInProgress) return;

    setPendingGroupName(name);
    setShowCreateAndEditConfirm(true);
  };

  const cancelCreateAndEditGroup = () => {
    setShowCreateAndEditConfirm(false);
    setPendingGroupName('');
  };

  const confirmCreateAndEditGroup = () => {
    setShowCreateAndEditConfirm(false);
    pendingGroupActionRef.current = 'createAndEdit';
    createPartnerGroup(pendingGroupName);
    setPendingGroupName('');
  };

  // ------------------------------ handlers ------------------------------
  function closeModals() {
    setIsAdd(false);
    setIsUpdating(false);
    setIsView(false);
    setSelectedFeeder(null);
    reset(feederInitialValues);
  }

  const handleAdd = () => {
    setSelectedFeeder(null);
    setIsUpdating(false);
    setIsAdd(true);
  };

  // The whole row is already in hand, so View just holds onto it. `isUpdating`
  // stays false, which is what keeps `formValues` on the blank initial values -
  // viewing a feeder must not hydrate the add/update form.
  const handleView = (item) => {
    setSelectedFeeder(item);
    setIsView(true);
  };

  const handleEdit = (item) => {
    setSelectedFeeder(item);
    setIsUpdating(true);
    setIsAdd(true);
    setSearchLayout(false);
  };

  const handleDelete = (item) => {
    if (!item?.id) return;

    deleteConfirmation().then((result) => {
      if (result.isConfirmed) deleteFeeder(item.id);
    });
  };

  const onSubmit = (formData) => {
    const payload = toFeederPayload(formData);

    if (isUpdating) updateFeeder({ id: selectedFeeder?.id, ...payload });
    else addFeeder(payload);
  };

  // Clear returns the add form to how it opened, suggested code included -
  // but only when the code itself was one of the fields reset, so a partial
  // reset never overwrites a code the user typed.
  const clearCurrentStep = (fieldNames = []) => {
    if (!fieldNames?.length) {
      reset(formValues);
      applySuggestedCode();
      return;
    }
    fieldNames.forEach((fieldName) => resetField(fieldName));
    if (fieldNames.includes('feederCode')) applySuggestedCode();
  };

  // ------------------------------ config ------------------------------
  const columns = useMemo(
    () => buildFeederColumns({ page, size }),
    [page, size]
  );

  const { handleExport, onFilteredDataChange, onVisibleColumnsChange } =
    useListExcelExport({
      columns,
      rows: data?.data?.data,
      slOffset: size * (page - 1),
      fileName: 'Feeder'
    });

  const sections = useMemo(
    () =>
      buildFeederFormSections({
        reconGlOptions,
        groupOptions,
        onCreateGroup: handleCreateGroup,
        onCreateAndEditGroup: handleCreateAndEditGroup
      }),
    [reconGlOptions, groupOptions, addGroupInProgress]
  );

  const searchFields = useMemo(
    () => buildFeederSearchFields({ groupOptions }),
    [groupOptions]
  );

  // `isShow` is mandatory - DataTable renders nothing for an action without it.
  const actionIcons = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-success',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: () => true
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => true
    }
  ];

  return (
    <>
      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={FEEDER_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={FEEDER_LIST}
              handleAdd={handleAdd}
              handleClose={closeModals}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
              handleExport={handleExport}
              // excelIsLoading={excelLoading}
            />

            {/*...................... Add / Update ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <>
                <FeederFormModal
                  style={
                    showCreateAndEditConfirm
                      ? { filter: 'blur(4px)', pointerEvents: 'none' }
                      : undefined
                  }
                  isUpdating={isUpdating}
                  sections={sections}
                  control={control}
                  errors={errors}
                  isDirty={isDirty}
                  isSubmitting={addInProgress || updateInProgress}
                  onSubmit={handleSubmit(onSubmit)}
                  onReset={clearCurrentStep}
                  onClose={closeModals}
                />

                <CommonModal
                  show={showCreateAndEditConfirm}
                  onClose={cancelCreateAndEditGroup}
                  showCloseButton
                  title="Create and Edit Group">
                  <p className="mb-4">
                    This Feeder will not be created. You will be redirected to
                    Partner Group to edit the new group. Do you want to
                    continue?
                  </p>

                  <div className="d-flex justify-content-end gap-3">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={cancelCreateAndEditGroup}>
                      No, cancel
                    </Button>

                    <Button
                      type="button"
                      variant="success"
                      onClick={confirmCreateAndEditGroup}>
                      Yes, continue
                    </Button>
                  </div>
                </CommonModal>
              </>
            )}

            {/*...................... View ......................*/}
            {isView && (
              <FeederViewModal
                feeder={selectedFeeder ?? {}}
                onClose={closeModals}
              />
            )}

            {/*...................... Filter ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <DataTable
                  columns={columns}
                  data={data?.data?.data ?? []}
                  page={page}
                  size={size}
                  setPage={setPage}
                  setSize={setSize}
                  isLoading={isLoading}
                  totalPages={data?.data?.totalPages}
                  totalRecords={data?.data?.totalRecords}
                  actionIcons={actionIcons}
                  isHeaderSticky={true}
                  onFilteredDataChange={onFilteredDataChange}
                  onVisibleColumnsChange={onVisibleColumnsChange}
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

export default Feeder;
