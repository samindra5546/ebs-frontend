import { yupResolver } from '@hookform/resolvers/yup';
import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';

import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { notifySuccess } from '@accounting/utils/customToast';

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

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const canOpenForm = hasAddPermission || hasUpdatePermission;

  // Both dropdowns load with the page rather than on modal open: a react-select
  // can only render a LABEL once its options exist, so fetching them lazily
  // would leave an edited record's Partner Type / Parent Group looking blank.
  const { data: { data: partnerTypeOptions = [] } = {} } = useGET(
    API.RECON_GL_FOR_DD,
    null,
    hasViewPermission
  );

  const {
    data: { data: parentGroupOptions = [] } = {},
    refetch: refetchParentGroups
  } = useGET(API.PARTNER_GROUP_DROPDOWN, null, canOpenForm);

  // Every saved group becomes a candidate parent, so this list goes stale the
  // moment one is added, renamed or deleted - React Query would otherwise serve
  // the copy cached when the page loaded. Refreshed on OPEN rather than on
  // submit so it also picks up changes made by someone else since page load;
  // because the query stays enabled from page load, the cached options render
  // immediately and are replaced in-place, so no label ever blanks out.
  const openModal = () => {
    refetchParentGroups();
    setIsAdd(true);
  };

  const handleEdit = (item) => {
    setIsUpdating(true);
    setEditableItem(item);
    openModal();
  };

  const handleAddBtn = () => openModal();

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
  };

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(partnerGroupValidationSchema),
    defaultValues: EMPTY_VALUES,
    values: isEmptyObject(editableItem)
      ? EMPTY_VALUES
      : {
          name: editableItem?.name ?? '',
          partnerType: editableItem?.partnerType ?? '',
          parentGroupId: editableItem?.parentGroupId ?? null
        }
  });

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
    excludeGroupId: editableItem?.id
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
      <AccPageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={PARTNER_GROUP} />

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
