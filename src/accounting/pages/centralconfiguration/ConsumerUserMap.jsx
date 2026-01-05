import React, {
  useState,
  forwardRef,
  useImperativeHandle,
  useRef
} from 'react';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
// import Select from 'react-select';
import * as yup from 'yup';
// import { useUserContext } from '../../../context/UserProvider';
import CommonModal from '../../components/common/CommonModal';

//Requisition
// import RequisitionUseGet from '../../../requisition/hooks/useGet';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import useAccessPermission from '../../hooks/useAccessPermission';
import styles from '../chequeManagement/common.module.css';
import CommonInputFields from '../../components/common/CommonInputFields';
import { Button } from 'react-bootstrap';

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
                className="mt-2"
                onClick={() => reset()}
                disabled={!isDirty}>
                {isUpdating ? `Reset` : `Clear`}
              </Button>

              <Button
                type="submit"
                variant="primary"
                className="mt-2"
                disabled={!isDirty}>
                Submit
              </Button>
            </div>
          </form>
        </div>
      </CommonModal>
    );
  }
);

const ConsumerUserMap = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { CONSUMER_USER_MENU, CONSUMER_USER_LIST, CONFIG_TITLE_TXT } =
    BREADCRUMB_TEXT.config;

  // const { userData } = useUserContext();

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

  //Delete Map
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

  // check if searching mode is on or not
  const isSearching = useIsSearching(searchValues);

  // Get map list
  const { data, isLoading, refetch } = useGET(
    API.CONSUMER_USER_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Get all consumer dropdown list
  const { data: consumerDropdown } = useGET(`${API.API_CONSUMER_DD}`);
  const apiConsumers = consumerDropdown?.data;

  // Get all user dropdown list
  const { data: userDropdown } = useGET(`${API.GetDropdownForUsers}`);

  const users = userDropdown?.data?.map((user) => ({
    ...user,
    label: `${user?.name} <${user?.email}>`,
    value: user?.id
  }));
  // ?.filter((item) => item?.value !== userData?.id);
  const {data: {data: consumerTypes=[]}={}} = useGET(`${API.API_CONSUMER_TYPE_DD}`);
  //Create Map
  const addEndPint = API.ADD_CONSUMER_USER;
  const { mutate: CreateMap, isLoading: mapCreationInProgress } = usePost(
    addEndPint,
    onSuccess
  );

  //Update Map
  const mapUpdateEndpoint = API.UPDATE_CONSUMER_USER;
  const { mutate: UpdateMap, isLoading: updateMapInProgress } = usePut(
    mapUpdateEndpoint,
    onSuccess
  );

  const onSubmit = (data) => {
    let formData = {
      userId: parseInt(data?.userId),
      apiConsumerId: parseInt(data?.apiConsumerId),
      consumerType: parseInt(data.consumerType)
    };

    if (isUpdating) {
      formData.id = parseInt(editableItem?.id);
      UpdateMap(formData);
    } else {
      CreateMap(formData);
    }
  };

  const headings = [
    { label: 'User Name', className: '', key: 'userName' },
    { label: 'Email', className: '', key: 'email' },
    { label: 'API Consumer Name', className: '', key: 'apiConsumerName' },
    { label: "Consumer Type", className: "", key: "consumerTypeName"},
  ];

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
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
    },
  ];

  return (
    <>
      <PageTitle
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

