// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { yupResolver } from '@hookform/resolvers/yup';
import * as XLSX from 'xlsx';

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
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';

// --- local ---
import {
  buildDimensionItemFields,
  buildDimensionItemHeadings,
  buildDimensionItemSearchFields,
  DIMENSION_ITEM_FORM_DEFAULTS,
  dimensionItemValidationSchema
} from './dimensionItem.constants';

const DimensionItemSetup = () => {
  const { CONFIG_TITLE_TXT, DIM_ITEM_TXT } = BREADCRUMB_TEXT.config;

  const {
    GetCompanyDimensionsItems,
    AddCompanyDimensionsItems,
    UpdateCompanyDimensionsItems,
    DeleteCompanyDimensionsItems,
    CompanyDimensions_DD
  } = API;

  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDownloadPermission
  } = useAccessPermission();

  const [isAdd, setIsAdd] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editableItem, setEditableItem] = useState(
    DIMENSION_ITEM_FORM_DEFAULTS
  );
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(dimensionItemValidationSchema),
    defaultValues: DIMENSION_ITEM_FORM_DEFAULTS,
    values: editableItem
  });

  const { data: { data: availableDimensions = [] } = {} } =
    useGET(CompanyDimensions_DD);

  const {
    data: dimensionItemData,
    isLoading,
    refetch
  } = useGET(
    `${GetCompanyDimensionsItems}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const dimensionNameById = useMemo(
    () =>
      new Map(
        (availableDimensions ?? []).map((dimension) => [
          dimension?.id,
          dimension?.name
        ])
      ),
    [availableDimensions]
  );

  const headings = useMemo(
    () => buildDimensionItemHeadings({ dimensionNameById }),
    [dimensionNameById]
  );

  const fields = useMemo(
    () => buildDimensionItemFields({ dimensionOptions: availableDimensions }),
    [availableDimensions]
  );

  const searchFields = useMemo(
    () =>
      buildDimensionItemSearchFields({ dimensionOptions: availableDimensions }),
    [availableDimensions]
  );

  // On edit, "Reset" restores the row being edited; on add it clears the form.
  const resetFormHandler = () => {
    reset(isEditing ? editableItem : DIMENSION_ITEM_FORM_DEFAULTS);
  };

  const modalClose = () => {
    setEditableItem(DIMENSION_ITEM_FORM_DEFAULTS);
    reset(DIMENSION_ITEM_FORM_DEFAULTS);
    setIsEditing(false);
    setIsAdd(false);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    modalClose();
  };

  const { mutate: addDimensionItem, isLoading: addInProgress } = usePost(
    AddCompanyDimensionsItems,
    onSuccess
  );

  const { mutate: updateDimensionItem, isLoading: updateInProgress } = usePut(
    UpdateCompanyDimensionsItems,
    onSuccess
  );

  const { mutate: deleteDimensionItem } = useDelete(
    DeleteCompanyDimensionsItems,
    onSuccess
  );

  const onSubmit = (formData = {}) => {
    const payload = {
      code: formData?.code?.trim(),
      name: formData?.name?.trim(),
      address: formData?.address || null,
      contactInfo: formData?.contactInfo || null,
      dimensionId: formData?.dimensionId
    };

    if (isEditing) updateDimensionItem({ id: editableItem?.id, ...payload });
    else addDimensionItem(payload);
  };

  // Built in the browser from the rows already on screen - no export API.
  const handleExport = () => {
    const rows = (dimensionItemData?.data?.data ?? []).map((item) => ({
      Dimension: dimensionNameById.get(item?.dimensionId) ?? '',
      Name: item?.name ?? '',
      Code: item?.code ?? '',
      'Contact Info': item?.contactInfo ?? '',
      Address: item?.address ?? '',
      Status: item?.isActive ? 'Active' : 'Inactive'
    }));
    if (!rows.length) return;

    const sheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'Dimension Items');
    XLSX.writeFile(workbook, 'Dimension Item List.xlsx');
  };

  const handleAddBtn = () => {
    setEditableItem(DIMENSION_ITEM_FORM_DEFAULTS);
    setIsEditing(false);
    setIsAdd(true);
  };

  const handleEdit = (item = {}) => {
    setEditableItem({
      id: item?.id,
      dimensionId: item?.dimensionId ?? null,
      name: item?.name ?? '',
      code: item?.code ?? '',
      contactInfo: item?.contactInfo ?? '',
      address: item?.address ?? ''
    });
    setIsEditing(true);
    setIsAdd(true);
  };

  const handleDelete = (item = {}) => {
    if (!item?.id) return;

    deleteConfirmation().then((result) => {
      if (result.isConfirmed) deleteDimensionItem(item?.id);
    });
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-success',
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

  return (
    <>
      <AccPageTitle activeMenu={DIM_ITEM_TXT} motherMenu={CONFIG_TITLE_TXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={DIM_ITEM_TXT}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              handleExport={handleExport}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Filter Component ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                setSearchPage={setPage}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={dimensionItemData?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal
                show={true}
                showCloseButton
                title={`${isEditing ? 'Update' : 'Add New'} Dimension Item`}
                onClose={modalClose}
                size={'lg'}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  {fields?.map((field) => (
                    <div key={field?.name}>
                      <CommonInputFields
                        type={field?.type}
                        name={field?.name}
                        label={field?.label}
                        placeholder={field?.placeholder}
                        required={field?.isRequired}
                        errors={errors}
                        control={control}
                        {...(field?.type === 'searchableDropdown' && {
                          options: field?.options,
                          optionMaxWidth: '400px',
                          isClearable: true
                        })}
                      />
                    </div>
                  ))}

                  <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
                    <Button
                      type="reset"
                      variant="danger"
                      onClick={resetFormHandler}
                      disabled={addInProgress || updateInProgress}>
                      {isEditing ? FORM_TEXTS.RESET : FORM_TEXTS.CLEAR}
                    </Button>

                    <Button
                      type="submit"
                      variant="success"
                      disabled={addInProgress || updateInProgress}>
                      {isEditing ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
                    </Button>
                  </div>
                </form>
              </CommonModal>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default DimensionItemSetup;
