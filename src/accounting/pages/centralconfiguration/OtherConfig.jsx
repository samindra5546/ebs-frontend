import React, { Suspense, useMemo, useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import DataTable from '../../components/common/DataTable/DataTable';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { Button } from 'react-bootstrap';
import { FORM_TEXTS } from '../../utils/formText';
import CommonInputFields from '../../components/common/CommonInputFields';
import CommonModal from '../../components/common/CommonModal';
import { useForm, useWatch } from 'react-hook-form';
import { notifyError, notifySuccess } from '../../utils/customToast';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import useDelete from '../../hooks/use-delete';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';

const OtherConfig = () => {
  const { CONFIG_TITLE_TXT, OTHER_CONFIG } = BREADCRUMB_TEXT.config;

  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const validationSchema = yup
    .object({
      dimensionId: yup.string().required('Required field'),
      name: yup.string().required('Required field'),
      code: yup.string().required('Required field'),
      parentId: yup
        .string()
        .nullable()
        .when('parentDimensionId', {
          is: (val) => !!val,
          then: (schema) => schema.required('Required Field'),
          otherwise: (schema) => schema.notRequired().nullable()
        })
    })
    .required();

  const {
    GetCompanyDimensionsItems,
    AddCompanyDimensionsItems,
    UpdateCompanyDimensionsItems,
    DeleteCompanyDimensionsItems,
    CompanyDimensions_DD,
    CompanyDimensionsItems_DD
  } = API;

  const [isAdd, setIsAdd] = useState(false);
  const [isEditingFlag, setIsEditingFlag] = useState(false);
  const [editableItem, setEditableItem] = useState({
    dimensionId: null,
    parentId: null,
    name: '',
    code: '',
    address: '',
    contactInfo: '',
    parentDimensionId: null
  });

  const {
    handleSubmit,
    reset,
    watch,
    clearErrors,
    control,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema),
    values: editableItem
  });

  const hasParentId = useWatch({ control, name: 'parentDimensionId' });

  const { data: { data: availableDimensions = [] } = {} } =
    useGET(CompanyDimensions_DD);

  const { data: { data: availableDimensionItems = [] } = {} } = useGET(
    `${CompanyDimensionsItems_DD}?dimensionId=${hasParentId}`,
    null,
    !!hasParentId
  );

  const {
    data,
    isLoading: ChartDataLoading,
    refetch
  } = useGET(GetCompanyDimensionsItems);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    modalClose();
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const resetFormHandler = () => {
    reset();
  };

  const modalClose = () => {
    setEditableItem({});
    resetFormHandler();
    setIsAdd(false);
    setIsEditingFlag(false);
  };

  const { mutate: updateDimensionItem, isLoading: updateInProgress } = usePut(
    UpdateCompanyDimensionsItems,
    onSuccess
  );

  const { mutate: addDimensionItem, isLoading: addInProgress } = usePost(
    AddCompanyDimensionsItems,
    onSuccess
  );

  const onSubmit = (data = {}) => {
    const { parentDimensionId, ...rest } = data;
    const payload = { ...rest, parentId: data?.parentId || null };

    if (isEditingFlag)
      updateDimensionItem({ id: editableItem?.id, ...payload });
    else addDimensionItem(payload);
  };

  const { mutate: deleteDimensionItem, isLoading: Loading } = useDelete(
    DeleteCompanyDimensionsItems,
    onSuccess
  );

  const handleDelete = (item) => {
    if (item?.children?.length > 0) {
      notifyError('Delete child dimensions first!');
      return;
    }

    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) deleteDimensionItem(id);
      });
    }
  };

  const columns = [
    {
      header: '',
      accessorKey: 'sl',
      meta: { hideInToggler: true },
      //   size: 100,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
      rowBg: (original) =>
        original?.isReconGL ? 'var(--table-row-muted-bg)' : ''
    },
    {
      header: 'Dimension',
      accessorKey: 'name',
      size: 300,
      enableColumnFilter: true,
      filterFn: 'customFilter',
      cell: (info) => info.getValue() ?? 'N/A'
    },
    {
      accessorKey: 'Code',
      accessorKey: 'code',
      enableColumnFilter: true,
      filterFn: 'customFilter'
    },
    {
      accessorKey: 'Address',
      accessorKey: 'address',
      enableColumnFilter: true,
      filterFn: 'customFilter'
    },
    {
      accessorKey: 'Contact',
      accessorKey: 'contactInfo',
      enableColumnFilter: true,
      filterFn: 'customFilter'
    }
    // {
    //   accessorKey: 'accStatus',
    //   header: 'Status',
    //   size: 100,
    //   enableColumnFilter: true,
    //   enableGlobalFilter: false,
    //   enableSorting: false,
    //   filterFn: 'selectorFilter',
    //   cell: (info) => {
    //     let value = info.getValue();
    //     if (value) {
    //       return '🟢 Active';
    //     } else {
    //       return '🔴 In Active';
    //     }
    //   },
    //   meta: {
    //     align: 'center',
    //     filterType: 'select',
    //     filterOptions: [
    //       { value: '', label: '-- Select --' },
    //       { value: true, label: 'Active' },
    //       { value: false, label: 'In Active' }
    //     ]
    //   }
    // }
  ];

  const handleDropdownChange = (selectedItem, fieldName) => {
    if (fieldName === 'dimensionId') {
      if (selectedItem?.parentId) {
        setValue('parentDimensionId', selectedItem.parentId);
      } else {
        setValue('parentDimensionId', null);
        setValue('parentId', null);
        clearErrors('parentId');
      }
    }

    if (fieldName === 'parentId') clearErrors('parentId');
  };

  const fields = [
    {
      label: 'Select Type',
      name: 'dimensionId',
      type: 'searchableDropdown',
      options: availableDimensions,
      isRequired: true,
      isDisabled: !!isEditingFlag
    },
    {
      label: 'Select Parent',
      name: 'parentId',
      type: 'searchableDropdown',
      options: availableDimensionItems,
      isRequired: !!hasParentId,
      isDisabled: !!isEditingFlag
    },
    {
      label: 'Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter name',
      isRequired: true
    },
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter code',
      isRequired: true
    },
    {
      label: 'Contact Info',
      name: 'contactInfo',
      type: 'text',
      placeholder: 'Enter contact'
    },
    {
      label: 'Address',
      name: 'address',
      type: 'htmlTextarea',
      placeholder: 'Enter address'
    }
  ];

  const handleEdit = (item) => {
    const formItem = {
      id: item?.id,
      dimensionId: item?.dimensionId,
      parentId: item?.parent?.id,
      name: item?.name,
      code: item?.code,
      address: item?.address,
      contactInfo: item?.contactInfo,
      parentDimensionId: item?.parent?.dimensionId
    };

    setEditableItem(formItem);
    setIsEditingFlag(true);
    setIsAdd(true);
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-success',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      //   isShow: ({ original: item = {} }) => item?.isParent?.toUpperCase() === 'C'
      isShow: () => true
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => true

      //   ({ original: item = {} }) =>
      //     item?.reconGlForName?.toLowerCase() === 'vendor' ||
      //     item?.reconGlForName?.toLowerCase() === 'customer'
    }
  ];

  return (
    <>
      <AccPageTitle activeMenu={OTHER_CONFIG} motherMenu={CONFIG_TITLE_TXT} />

      <div className="card">
        <CommonCardHeader
          title={'All Center Setup'}
          handleAdd={handleAddBtn}
          handleClose={modalClose}
          disabledFilter
          //   disabledAdd
          //   enableExport
          //   handleExport={handleExport}
          //   excelIsLoading={isLoading}
        />

        <div className="card-body">
          <Suspense fallback>
            <DataTable
              columns={columns}
              data={data?.data ?? []}
              isTree={true}
              childKey="children"
              showColFilter={true}
              showColVisibilitySetting={false}
              autoFillWidth
              isHeaderSticky
              isLoading={ChartDataLoading}
              isExpanded
              //   isRowVirtualized
              //   onFilteredDataChange={handleFilteredDataChange}
              canPaginate={false}
              rowClassName={(original) => {
                const c = [];
                if (original?.isReconGL) c.push('fst-italic');
                if (original?.isParent?.toLowerCase() === 'p')
                  c.push('fw-bold');
                return c.join(' ');
              }}
              actionIcons={actionIcons}
            />
          </Suspense>
        </div>

        {/*...................... Modal Form ......................*/}
        {isAdd && (hasAddPermission || hasUpdatePermission) && (
          <CommonModal
            show={true}
            showCloseButton
            title={`${isEditingFlag ? 'Update' : 'Add New'} Center`}
            onClose={modalClose}
            size={'lg'}>
            <form action="#" method="post" onSubmit={handleSubmit(onSubmit)}>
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
                    disabled={field?.isDisabled}
                    {...(field?.type === 'searchableDropdown' && {
                      dataLabel: field?.dataLabel,
                      dataValue: field?.dataValue,
                      options: field?.options,
                      readOnly: field?.isDisabled,
                      onChangeHandler: (data) =>
                        handleDropdownChange(data, field?.name),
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
                  {isEditingFlag ? FORM_TEXTS.RESET : FORM_TEXTS.CLEAR}
                </Button>

                <Button
                  type="submit"
                  variant="success"
                  disabled={addInProgress || updateInProgress}>
                  {isEditingFlag ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
                </Button>
              </div>
            </form>
          </CommonModal>
        )}
      </div>
    </>
  );
};

export default OtherConfig;
