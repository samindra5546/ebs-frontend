// --- third-party packages ---
import { useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

// --- @revenue module ---
import { API } from '@revenue/api/endPoint';
import useDelete from '@revenue/hooks/use-delete';
import useGET from '@revenue/hooks/use-get.hook';
import useLazyGet from '@revenue/hooks/use-lazy-get.hook';
import usePost from '@revenue/hooks/use-post.hook';
import usePut from '@revenue/hooks/use-put.hook';
import { BREADCRUMB_TEXT } from '@revenue/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { notifySuccess } from '@accounting/utils/customToast';

// --- local ---
import glTextwiseCoaMapSchema from './glTextwiseCoaMapSchema';

const { TITLE_TEXT, GL_TEXTWISE_COA_MAP_TITLE_TEXT, GL_TEXTWISE_COA_MAP_LIST } =
  BREADCRUMB_TEXT.glTextwiseCoaMap;

const EMPTY_VALUES = { glText: '', chartOfAccountId: null };

const GlTextwiseCoaMap = () => {
  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const [isAdd, setIsAdd] = useState(false);
  const [editId, setEditId] = useState(null);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isUpdating = Boolean(editId);
  const canOpenForm = hasAddPermission || hasUpdatePermission;

  // Loaded up front (not only with the modal): the list's Chart of Account
  // column resolves its label from this same list.
  const { data: { data: chartOfAccountOptions = [] } = {} } = useGET(
    API.GL_TEXT_MAPPING_COA_DD,
    null,
    hasViewPermission
  );

  // Force page 1 while a filter is applied - otherwise a search made from
  // page 3 asks the API for page 3 of a much shorter result set.
  const isSearching = useIsSearching(searchValues);

  // `searchValues` (`glText`, `chartOfAccountId`) goes out as query params.
  const { data, isFetching, refetch } = useGET(
    `${API.GL_TEXT_MAPPING}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // CommonTable wants `{ data: rows, totalPages }`. The list is normally the
  // paged envelope (rows one level down); a plain array body is wrapped so an
  // unpaged response still renders.
  const tableData = Array.isArray(data?.data)
    ? { data: data.data, totalPages: 1 }
    : data?.data;

  // Edit hydrates from GET /{id}, not from the list row, so the form never
  // depends on which fields the list happens to return.
  const { data: editRes } = useLazyGet(
    editId ? `${API.GL_TEXT_MAPPING}/${editId}` : null,
    editId
  );
  const editRecord = isUpdating ? editRes?.data : null;

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(glTextwiseCoaMapSchema),
    defaultValues: EMPTY_VALUES,
    values: editRecord
      ? {
          glText: editRecord?.glText ?? '',
          chartOfAccountId: editRecord?.chartOfAccountId ?? null
        }
      : EMPTY_VALUES
  });

  // The form lives above the modal's conditional render, so RHF keeps whatever
  // was typed after it closes; two Add sessions both resolve `values` to the
  // same EMPTY_VALUES reference and would never reset on their own.
  const modalClose = () => {
    setIsAdd(false);
    setEditId(null);
    reset(EMPTY_VALUES);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
  };

  const { mutate: addMapping, isLoading: addInProgress } = usePost(
    API.GL_TEXT_MAPPING,
    onSuccess
  );

  const { mutate: updateMapping, isLoading: updateInProgress } = usePut(
    API.GL_TEXT_MAPPING,
    onSuccess,
    false,
    {},
    true
  );

  const { mutate: deleteMapping } = useDelete(
    API.GL_TEXT_MAPPING,
    (message) => {
      notifySuccess(message);
      refetch();
    }
  );

  const handleAddBtn = () => setIsAdd(true);

  const handleEdit = (item) => {
    if (!item?.id) return;
    setEditId(item.id);
    setIsAdd(true);
  };

  const handleDelete = (item) => {
    if (!item?.id) return;

    deleteConfirmation().then((result) => {
      if (result.isConfirmed) deleteMapping(item.id);
    });
  };

  const onSubmit = (formData) => {
    const payload = {
      glText: formData?.glText?.trim(),
      chartOfAccountId: formData?.chartOfAccountId
    };

    if (isUpdating) {
      updateMapping({ id: editId, ...payload });
    } else {
      addMapping(payload);
    }
  };

  const fields = [
    {
      label: 'GL Text',
      name: 'glText',
      type: 'text',
      placeholder: 'Enter GL Text',
      required: true
    },
    {
      label: 'Chart of Account',
      name: 'chartOfAccountId',
      type: 'searchableDropdown',
      options: chartOfAccountOptions,
      labelKey: 'name',
      valueKey: 'id',
      placeholder: 'Select Chart of Account',
      required: true,
      isClearable: true
    }
  ];

  const searchFields = [
    {
      label: 'GL Text',
      name: 'glText',
      type: 'text',
      placeholder: 'Enter GL Text'
    },
    {
      label: 'Chart of Account',
      name: 'chartOfAccountId',
      isSearchable: true,
      options: chartOfAccountOptions,
      dataLabel: 'name',
      dataValue: 'id'
    }
  ];

  const chartOfAccountLabels = useMemo(
    () => new Map(chartOfAccountOptions.map((opt) => [opt?.id, opt?.name])),
    [chartOfAccountOptions]
  );

  const headings = [
    { label: 'GL Text', key: 'glText' },
    {
      label: 'Chart of Account',
      key: 'chartOfAccountId',
      render: (value, item) =>
        item?.chartOfAccountName ?? chartOfAccountLabels.get(value) ?? '-'
    }
  ];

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

  const inProgress = addInProgress || updateInProgress;

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={GL_TEXTWISE_COA_MAP_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={GL_TEXTWISE_COA_MAP_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {isAdd && canOpenForm && (
              <CommonModal
                show={true}
                onClose={modalClose}
                showCloseButton
                title={`${isUpdating ? 'Update' : 'Add'} GL Textwise COA Map`}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  {fields.map((field) => (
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
                      onClick={() => reset()}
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
                  data={tableData}
                  isLoading={isFetching}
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

export default GlTextwiseCoaMap;
