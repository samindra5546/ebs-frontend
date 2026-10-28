// --- third-party packages ---
import React, {
  useState,
  forwardRef,
  useImperativeHandle,
  useRef
} from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import * as yup from 'yup';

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
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import styles from '../chequeManagement/common.module.css';

const UserApiConsumerModal = forwardRef(
  (
    { isUpdating = false, modalClose, fields = [], editableItem, onSubmit },
    ref
  ) => {
    const UserConsumerUpdateMapSchema = yup
      .object({
        userId: yup.string().trim().required('User is required'),
        apiConsumerId: yup.string().trim().required('Consumer is required')
      })
      .required();

    const {
      handleSubmit,
      reset,
      control,
      formState: { errors, isDirty }
    } = useForm({
      resolver: yupResolver(UserConsumerUpdateMapSchema),
      defaultValues: {
        userId: null,
        apiConsumerId: null,
        consumerType: null
      },
      values: {
        userId: editableItem?.userId ?? null,
        apiConsumerId: editableItem?.apiConsumerId ?? null,
        consumerType: editableItem?.consumerType ?? null
      }
    });

    useImperativeHandle(ref, () => ({
      resetForm: () => reset()
    }));

    return (
      <CommonModal show={true} size={'lg'}>
        <div>
          <div className="d-flex justify-content-between">
            <h3>{isUpdating ? `Update` : `Add`} Map for User & API Consumer</h3>
            <div onClick={modalClose} className={styles.hoverEffectPointer}>
              <MdClose size={16} />
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="row p-0 m-0">
              <div className="col-xs-12">
                {fields?.map((field) => (
                  <CommonInputFields
                    type={field?.type}
                    name={field?.name}
                    label={field?.label}
                    placeholder={field?.placeholder}
                    disabled={field?.disabled}
                    required={field?.isRequired}
                    errors={errors}
                    control={control}
                    {...(field?.type === 'searchableDropdown' && {
                      dataLabel: field?.dataLabel,
                      dataValue: field?.dataValue,
                      options: field?.options,
                      isClearable: field?.isClearable
                    })}
                    key={field?.name}
                  />
                ))}
              </div>
            </div>

            <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
              <Button
                type="button"
                variant="danger"
                onClick={() => reset()}
                disabled={!isDirty}>
                {isUpdating ? `Reset` : `Clear`}
              </Button>

              <Button type="submit" variant="primary" disabled={!isDirty}>
                Submit
              </Button>
            </div>
          </form>
        </div>
      </CommonModal>
    );
  }
);

UserApiConsumerModal.displayName = 'UserApiConsumerModal';

const ConsumerUserMap = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { CONSUMER_USER_MENU, CONSUMER_USER_LIST, CONFIG_TITLE_TXT } =
    BREADCRUMB_TEXT.config;

  const [isAdd, setIsAdd] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    modalClose();
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const handleEdit = (data) => {
    setEditableItem({
      userId: data?.userId,
      apiConsumerId: data?.apiConsumerId,
      consumerType: data?.consumerType,
      id: data?.id
    });

    setIsUpdating(true);
  };

  const mapDeleteEndpoint = API.DEL_CONSUMER_USER;
  const { mutate: DeleteConsumerUserMap } = useDelete(
    mapDeleteEndpoint,
    onSuccess
  );

  const modalRef = useRef();
  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
    // handleReset();
    if (modalRef.current) {
      modalRef.current.resetForm();
    }
  };

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteConsumerUserMap(id);
        }
      });
    }
  };

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.CONSUMER_USER_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const { data: consumerDropdown } = useGET(`${API.API_CONSUMER_DD}`);
  const apiConsumers = consumerDropdown?.data;

  const { data: userDropdown } = useGET(`${API.GetDropdownForUsers}`);

  const users = userDropdown?.data?.map((user) => ({
    ...user,
    label: `${user?.name} <${user?.email}>`,
    value: user?.id
  }));
  // ?.filter((item) => item?.value !== userData?.id);
  const { data: { data: consumerTypes = [] } = {} } = useGET(
    `${API.API_CONSUMER_TYPE_DD}`
  );

  const { mutate: CreateMap, isLoading: mapCreationInProgress } = usePost(
    API.ADD_CONSUMER_USER,
    onSuccess
  );

  const { mutate: UpdateMap, isLoading: updateMapInProgress } = usePut(
    API.UPDATE_CONSUMER_USER,
    onSuccess
  );

  const onSubmit = (data) => {
    let formData = {
      userId: data?.userId,
      apiConsumerId: data?.apiConsumerId,
      consumerType: parseInt(data.consumerType)
    };

    if (isUpdating) {
      formData.id = editableItem?.id;
      UpdateMap(formData);
    } else {
      CreateMap(formData);
    }
  };

  const headings = [
    { label: 'User Name', className: '', key: 'userName' },
    { label: 'Email', className: '', key: 'email' },
    { label: 'API Consumer Name', className: '', key: 'apiConsumerName' },
    { label: 'Consumer Type', className: '', key: 'consumerTypeName' }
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

  const fields = [
    {
      label: 'API Consumer',
      placeholder: 'Choose a Branch',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'apiConsumerId',
      type: 'searchableDropdown',
      options: apiConsumers,
      isRequired: true,
      isClearable: true,
      isSearchable: false
    },
    {
      label: 'User',
      placeholder: 'Enter User',
      dataLabel: 'label',
      dataValue: 'value',
      name: 'userId',
      type: 'searchableDropdown',
      options: users,
      isRequired: true,
      isClearable: true,
      isSearchable: true
    },
    {
      label: 'API Consumer Type',
      placeholder: 'Choose a consumer type',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'consumerType',
      type: 'searchableDropdown',
      options: consumerTypes,
      isRequired: true,
      isClearable: true,
      isSearchable: false
    }
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu={CONSUMER_USER_MENU}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={CONSUMER_USER_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={isAdd}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              // enableExport={hasDownloadPermission}
            />

            {/*...................... Modal to Create / Update  ......................*/}
            {isAdd && hasAddPermission && (
              <UserApiConsumerModal
                modalClose={modalClose}
                fields={fields}
                editableItem={editableItem}
                onSubmit={onSubmit}
                isUpdating={false}
                ref={modalRef}
              />
            )}

            {isUpdating && hasUpdatePermission && (
              <UserApiConsumerModal
                modalClose={modalClose}
                fields={fields}
                editableItem={editableItem}
                onSubmit={onSubmit}
                isUpdating={true}
                ref={modalRef}
              />
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={fields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  isActionSticky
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

export default ConsumerUserMap;

