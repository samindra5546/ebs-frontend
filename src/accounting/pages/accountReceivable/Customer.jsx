import SectionTitle from '@/common/components/SectionTitle';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';
import { getActiveBranch } from '@/utilities/localStorage';
import { API } from '@accounting/api/endpoints';
import CustomerValidationSchema from '@accounting/components/centralconfiguration/validation/CustomerValidationSchema';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import SearchModal from '@accounting/components/common/SearchModal';
import useDelete from '@accounting/hooks/use-delete';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import styles from '@accounting/pages/chequeManagement/common.module.css';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import {
  allowOnlyPhoneNumber,
  isEmptyObject
} from '@accounting/utils/commonFunc';
import { booleanOptions } from '@accounting/utils/constants';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';
import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { FaEye } from 'react-icons/fa';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';

const Customer = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { CUSTOMER_TITLE_TEXT, TITLE_TEXT, CUSTOMER_LIST } =
    BREADCRUMB_TEXT.accReceivable;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [showModal, setShowModal] = useState(false);
  const [isView, setIsView] = useState(false);

  const isSearching = useIsSearching(searchValues);
  const activeBranch = getActiveBranch();

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1 + size * (page - 1),
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        header: 'Group',
        accessorKey: 'customerGroupName',
        filterFn: 'customFilter'
      },
      {
        header: 'Customer Name',
        accessorKey: 'customerName',
        filterFn: 'customFilter'
      },
      {
        header: 'Agency Code',
        accessorKey: 'agencyCode',
        filterFn: 'customFilter'
      },
      {
        header: 'Mobile',
        accessorKey: 'mobileNumber',
        filterFn: 'customFilter'
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ getValue }) => {
          const value = getValue();
          return value ? <span>🟢 Active</span> : <span>🔴 Inactive</span>;
        },
        meta: {
          align: 'center',
          filterType: 'select',
          filterOptions: [
            { value: '', label: '-- Select --' },
            { value: true, label: 'Active' },
            { value: false, label: 'Inactive' }
          ]
        },
        filterFn: 'selectorFilter',
        enableGlobalFilter: false
      }
    ],
    [page, size]
  );

  //export customer list
  const { downloadExcel } = useExcelDownload();
  const customerExport = API.CUSTOMER_EXPORT;
  const handleExport = () => {
    const fileName = 'Customer';
    downloadExcel(customerExport, searchValues, fileName);
  };

  // Get all customer list
  const { data, isLoading, refetch } = useGET(
    API.GET_LIST_CUSTOMER +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const { data: reconGLList } = useGET(
    `${API.SP_CODE_DD}`,
    {
      reconGLFor: 2,
      branchIds: activeBranch?.branchId ?? null
    },
    isAdd || searchLayout ? true : false
  );

  const sanitizedReconList = reconGLList?.data?.map((item) => ({
    label: `(${item?.code}) ${item?.name}`,
    value: item?.id
  }));

  const handleView = (data) => {
    // console.log(data);
    setEditableItem(data);
    setIsView(true);
  };

  const getValue = (key) => {
    const propertyKey = detailsKeyValueMap.get(key);
    return propertyKey
      ? editableItem[propertyKey] === true
        ? 'Active'
        : editableItem[propertyKey] === false
          ? 'Inactive'
          : editableItem[propertyKey]
      : 'N/A';
  };

  const detailsKeyValueMap = new Map([
    ['Group', 'customerGroupName'],
    ['Name', 'customerName'],
    ['Manager Name', 'accountManager'],
    ['Agency Code', 'agencyCode'],
    ['Status', 'status'],

    ['Recon GL Code', 'reconGlNo'],
    ['GL Name', 'reconGlName'],

    ['Address', 'address'],
    ['City', 'city'],
    ['Mobile Number', 'mobileNumber'],
    ['Zone Code', 'zoneCode'],
    ['E-mail', 'emailAddress'],
    ['Zone Name', 'zoneName'],

    ['Payment Terms', 'paymentTerm'],
    ['Currency', 'currencyName']
  ]);

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
    setEditableItem(data);
    setSearchLayout(false);
  };

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          CustomerDelete(id);
        }
      });
    }
  };

  const handleAddBtn = () => {
    setValue('status', true, { shouldDirty: true });
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setIsView(false);
    setEditableItem({});
    resetFormHandler();
  };

  function handleCloseModal() {
    setShowModal(false);
  }

  const resetFormHandler = () => {
    reset();
  };

  const initialValues = {
    accName: '',
    accountManager: '',
    accountNo: '',
    address: '',
    agencyCode: '',
    chartOfParentAccountId: '',
    city: '',
    currencyInformationId: null,
    customerGroupId: '',
    customerName: '',
    customerNumber: '',
    emailAddress: '',
    reconGlIds: [],
    isReverseEntry: false,
    mobileNumber: '',
    paymentTermId: '',
    status: true,
    zoneCode: '',
    zoneName: ''
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(CustomerValidationSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editableItem)
      ? initialValues
      : {
          paymentTermId: editableItem?.paymentTermId?.toString() ?? '',
          currencyInformationId: editableItem?.currencyInformationId || null,
          customerGroupId: editableItem?.customerGroupId?.toString() || '',
          zoneCode: editableItem?.zoneCode ?? '',
          zoneName: editableItem?.zoneName ?? '',
          customerName: editableItem?.customerName || '',
          customerNumber: editableItem?.customerNumber || '',
          address: editableItem?.address ?? '',
          emailAddress: editableItem?.emailAddress || '',
          mobileNumber: editableItem?.mobileNumber || '',
          reconGlIds: editableItem.customerMaps.map((i) => ({
            label: i.reconGlName,
            value: i.reconGlId
          })),

          chartOfParentAccountId: editableItem?.reconGlId || '',
          accName: editableItem?.reconGlName || '',
          accountNo: editableItem?.reconGlNo || '',
          isReverseEntry: false,
          city: editableItem?.city || '',
          accountManager: editableItem?.accountManager ?? '',
          status: !!editableItem?.status,
          agencyCode: editableItem?.agencyCode ?? ''
        }
  });

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  //add customer
  const customerAdd = API.ADD_CUSTOMER;
  const { mutate, isLoading: addInProgress } = usePost(customerAdd, onSuccess);

  //update customer
  const updateCustomer = API.UPDATE_CUSTOMER;
  const { mutate: CustomerUpdate, isLoading: isCustomerUpdating } = usePut(
    updateCustomer,
    onSuccess
  );

  //delete customer
  const deleteCustomer = API.DELETE_CUSTOMER;
  const { mutate: CustomerDelete } = useDelete(deleteCustomer, onSuccess);

  const onSubmit = (data) => {
    const formData = {
      reconGlIds: data?.reconGlIds.map((i) => i.value),
      customerName: data?.customerName ?? '',
      reconGlId: data?.chartOfParentAccountId ?? null,
      paymentTermId:
        parseInt(data?.paymentTermId) > 0
          ? parseInt(data?.paymentTermId)
          : null,
      currencyInformationId: data?.currencyInformationId ?? null,
      customerGroupId:
        parseInt(data?.customerGroupId) > 0
          ? parseInt(data?.customerGroupId)
          : null,
      zoneCode: data?.zoneCode ?? '',
      zoneName: data?.zoneName ?? '',
      mobileNumber: data?.mobileNumber ?? '',
      emailAddress: data?.emailAddress || null,
      address: data?.address ?? '',
      city: data?.city ?? '',
      accountManager: data?.accountManager ?? '',
      status: Boolean(data?.status),
      agencyCode: data?.agencyCode ?? ''
    };

    if (isUpdating) {
      CustomerUpdate({ id: editableItem?.id, ...formData });
    } else
      mutate({ isReverseEntry: Boolean(data?.isReverseEntry), ...formData });
  };

  const getSelectedValue = (data) => {
    if (isEmptyObject(data)) {
      setValue('accName', '', { shouldDirty: true });
      setValue('chartOfParentAccountId', '', { shouldDirty: true });
      return;
    }

    setValue('accName', data?.accName, { shouldDirty: true });
    setValue('chartOfParentAccountId', data?.id, { shouldDirty: true });
  };

  //all drop downs
  const { data: customerGroupOptions } = useGET(API.CUSTOMER_GROUPS_DD);

  const { data: GrDropDown } = useGET(
    API.CUSTOMER_GROUPS_DD,
    null,
    isAdd ? true : false
  );
  const GroupsDropDown =
    GrDropDown?.data?.length > 0
      ? GrDropDown?.data?.map((gr) => ({
          name: `${gr.name}`,
          id: gr.id
        }))
      : [];

  //----------------------------- payment terms -----------------------------
  const { data: PaymentTerms } = useGET(
    API.PAYMENT_TERMS_DD,
    null,
    isAdd ? true : false
  );
  const TermsDropDown =
    PaymentTerms?.data?.length > 0
      ? PaymentTerms?.data?.map((paymentTerms) => ({
          name: `${paymentTerms.name}`,
          id: paymentTerms.id
        }))
      : [];

  const { data: CurrencyList } = useGET(
    `${API.DropdownForCurrency}`,
    null,
    isAdd ? true : false
  );

  const CurrencyDropDown =
    CurrencyList?.data?.length > 0
      ? CurrencyList?.data?.map((cur) => ({
          name: `${cur.name} (${cur.code})`,
          id: cur.id
        }))
      : [];

  const getSelectedValueFromDropDown = (data, field) => {
    if (field === 'bankAccountId')
      setValue('bankAccountName', data?.bankAccountName, { shouldDirty: true });
  };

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


  const fieldColClass = (field) => {
    if (field?.col) return field.col;
    if (
      field?.type === 'searchableMultiselectDropdown' ||
      field?.type === 'checkboxGroup'
    )
      return 'col-12';
    if (field?.type === 'textarea') return 'col-12 col-lg-8 col-xl-6';
    return 'col-12 col-sm-6 col-lg-4 col-xl-3';
  };

  const visibleFieldsOf = (section) =>
    section?.fields?.filter((field) => Object.keys(field ?? {}).length > 0) ??
    [];

  const sections = [
    {
      id: 1,
      name: 'customerInfo',
      title: 'Customer Information',
      fields: [
        {
          label: 'Group',
          name: 'customerGroupId',
          type: 'dropdown',
          placeholder: 'Select Group',
          options: GroupsDropDown,
          dataLabel: 'name',
          dataValue: 'id',
          required: true
        },
        {
          label: 'Name',
          name: 'customerName',
          type: 'text',
          placeholder: 'Enter Name',
          required: true
        },
        {
          label: 'Manager Name',
          name: 'accountManager',
          type: 'text',
          placeholder: 'Enter Name',
          required: false
        },
        {
          label: 'Agency Code',
          name: 'agencyCode',
          type: 'text',
          placeholder: 'Enter Code',
          required: true
        },
        {
          label: 'Status',
          name: 'status',
          type: 'status',
          required: false,
          onchange: (e) => {
            setValue('status', Boolean(e?.target?.checked), {
              shouldDirty: true
            });
          }
        },
        {},
        isUpdating && editableItem?.hasReverseEntry === true
          ? {}
          : {
              label: 'Create Supplier',
              name: 'isReverseEntry',
              type: 'checkbox',
              text: 'Yes'
            }
      ]
    },
    {
      id: 2,
      name: 'glInfo',
      title: 'Recon GL Map',
      fields: [
        {
          type: 'searchableMultiselectDropdown',
          name: 'reconGlIds',
          dataLabel: 'name',
          dataValue: 'id',
          options: sanitizedReconList
        }
        // {
        //   label: 'Recon GL Code',
        //   type: 'autocomplete',
        //   name: 'accountNo'
        //   // isParentGl: true
        // },
        // {
        //   label: 'GL Name',
        //   name: 'accName',
        //   type: 'text',
        //   placeholder: 'GL Name',
        //   disabled: true
        // }
      ]
    },
    {
      id: 3,
      name: 'paymentInfo',
      title: 'Payment Information',
      fields: [
        {
          label: 'Payment Terms',
          name: 'paymentTermId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: TermsDropDown,
          dataLabel: 'name',
          dataValue: 'id'
        },
        {
          label: 'Currency',
          name: 'currencyInformationId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: CurrencyDropDown,
          dataLabel: 'name',
          dataValue: 'id'
        }
      ]
    },
    {
      id: 4,
      name: 'contactInfo',
      title: 'Contact Information',
      fields: [
        {
          label: 'Address',
          name: 'address',
          type: 'textarea',
          placeholder: 'Enter Address'
        },
        {
          label: 'City',
          name: 'city',
          type: 'text',
          placeholder: 'Enter City'
        },
        {
          label: 'Mobile Number',
          name: 'mobileNumber',
          type: 'text',
          placeholder: 'Enter Mobile Number',
          isPhone: true
        },
        {
          label: 'Zone Code',
          name: 'zoneCode',
          type: 'text',
          placeholder: 'Enter Zone Code'
        },
        {
          label: 'E-mail',
          name: 'emailAddress',
          type: 'text',
          placeholder: 'Enter E-mail'
        },
        {
          label: 'Zone Name',
          name: 'zoneName',
          type: 'text',
          placeholder: 'Enter Zone Name'
        }
      ]
    }
  ];

  const searchFields = [
    {
      label: 'Group',
      name: 'customerGroupId',
      isSearchable: true,
      type: 'searchableDropdown',
      options: customerGroupOptions?.data || [],
      placeholder: 'Select Group'
    },
    {
      label: 'Customer Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Email Address',
      name: 'emailAddress',
      type: 'text',
      placeholder: 'Enter Email'
    },
    {
      label: 'Mobile Number',
      name: 'mobileNumber',
      type: 'text',
      placeholder: 'Enter Mobile Number'
    },
    {
      label: 'Agency Code',
      name: 'agencyCode',
      type: 'text',
      placeholder: 'Enter Agency Code'
    },
    {
      label: 'Zone Code',
      name: 'zoneCode',
      type: 'text',
      placeholder: 'Enter Zone Code'
    },
    {
      label: 'Manager',
      name: 'accountManager',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Status',
      name: 'status',
      type: 'status',
      options: booleanOptions(true),
      placeholder: 'Select Status'
    }
  ];

  return (
    <>
      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={CUSTOMER_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={CUSTOMER_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
              handleExport={handleExport}
            />
            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <>
                <CommonModal
                  show={true}
                  size={'xl'}
                  onClose={modalClose}
                  title={`${isUpdating ? 'Update' : 'Add'} Customer`}
                  showCloseButton>
                  <div className="form-validation">
                    <form
                      className="form-valide"
                      action="#"
                      method="post"
                      onSubmit={handleSubmit(onSubmit)}>
                      <div>
                        {sections?.map((item, index) => {
                          const visibleFields = visibleFieldsOf(item);

                          if (!visibleFields?.length) return null;

                          return (
                            <div
                              key={item?.id}
                              className={index > 0 ? 'mt-3' : ''}>
                              <SectionTitle>{item?.title}</SectionTitle>

                              <div className="row g-3">
                                {visibleFields.map((field) => (
                                  <div
                                    className={fieldColClass(field)}
                                    key={field?.name}>
                                    <div
                                      className={`${field?.type === 'autocomplete' ? 'position-relative' : ''}`}>
                                      <CommonInputFields
                                        type={field?.type}
                                        name={field?.name}
                                        label={field?.label}
                                        placeholder={field?.placeholder}
                                        disabled={field?.disabled}
                                        required={field?.required}
                                        errors={errors}
                                        control={control}
                                        floatingLabel
                                        noBottomMargin
                                        {...(field?.type ===
                                          'checkboxGroup' && {
                                          dataLabel: field?.dataLabel,
                                          dataValue: field?.dataValue,
                                          options: field?.options,
                                          height: 70
                                          // setValue: setValue,
                                          // getValue: getValues,
                                          // isReset: isReset,
                                          // showSearch: true,
                                          // isLoading:
                                          //   customerGlLoading &&
                                          //   !!watch('chartOfParentAccountId')
                                          //     ? true
                                          //     : false
                                        })}
                                        {...(field?.type ===
                                          'searchableMultiselectDropdown' && {
                                          dataLabel: field?.dataLabel,
                                          dataValue: field?.dataValue,
                                          options: field?.options
                                        })}
                                        {...(field?.type === 'dropdown' && {
                                          dataLabel: field?.dataLabel,
                                          dataValue: field?.dataValue,
                                          options: field?.options,
                                          getSelectedValue: (data) =>
                                            getSelectedValueFromDropDown(
                                              data,
                                              field?.name
                                            )
                                        })}
                                        {...(field?.type === 'text' &&
                                          field?.isPhone && {
                                            onKeyPress: (e) =>
                                              allowOnlyPhoneNumber(e)
                                          })}
                                        {...(field?.type === 'autocomplete' && {
                                          placeholder: field?.isParentGl
                                            ? 'Enter GL Code'
                                            : 'Enter Recon GL Code',
                                          asyncOptionsUrl:
                                            (field?.isParentGl
                                              ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                              : API.GlCode) +
                                            `?isActive=true&isReconGL=true&reconGLFor=customer&glCode=`,
                                          getSelectedValue: getSelectedValue,
                                          dataLabel: 'accountNo',
                                          dataValue: 'accountNo',
                                          onPasteAutoFill: true,
                                          inputDisable: false
                                        })}
                                        {...(field?.type === 'checkbox' && {
                                          text: field?.text
                                        })}
                                        //   {...field}
                                      />
                                      {field?.type === 'autocomplete' && (
                                        <Button
                                          className="position-absolute end-0 bottom-0 p-2"
                                          variant="outline-success"
                                          onClick={() => {
                                            setShowModal(true);
                                          }}>
                                          <BiSearch size={25} />
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                        <Button
                          type="reset"
                          size="sm"
                          variant="outline-danger"
                          onClick={resetFormHandler}
                          disabled={
                            addInProgress || isCustomerUpdating || !isDirty
                          }>
                          {FORM_TEXTS.CLEAR}
                        </Button>

                        <Button
                          type="submit"
                          size="sm"
                          variant="success"
                          disabled={
                            addInProgress || isCustomerUpdating || !isDirty
                          }>
                          {isUpdating ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
                        </Button>
                      </div>
                    </form>
                  </div>
                </CommonModal>

                <SearchModal
                  show={showModal}
                  onClose={handleCloseModal}
                  size={'lg'}
                  criteria={'c'}
                  getItemFromParentGlTable={(data) => {
                    if (!data) {
                      setValue('accName', '', { shouldDirty: true });
                      return;
                    }
                    setValue('accName', data?.accName, { shouldDirty: true });
                    setValue('chartOfParentAccountId', data?.id, {
                      shouldDirty: true
                    });
                    setValue('accountNo', data?.accountNo, {
                      shouldDirty: true
                    });
                    clearErrors('accountNo');
                  }}
                  customQuery="&isReconGL=true&reconGLFor=customer"
                  status={true}
                />
              </>
            )}

            {/*...................... View Customer ......................*/}
            {isView && (
              <CommonModal show={true} size={'lg'}>
                <div className="d-flex justify-content-between">
                  <h3 className="mb-3">{`Customer Details`}</h3>
                  <div
                    onClick={modalClose}
                    className={styles.hoverEffectPointer}>
                    <MdClose size={20} />
                  </div>
                </div>
                <div
                // style={{ border: '1px solid red' }}
                >
                  {sections?.map((item, index) => (
                    <fieldset
                      key={item?.id}
                      className="border rounded"
                      style={{
                        marginBottom: '2%',
                        padding: '0 2% 2%'
                      }}>
                      <legend className="float-none w-auto fs-4 fw-bold">
                        {item?.title}
                      </legend>

                      <Row>
                        {item?.fields
                          ?.filter(
                            (f) =>
                              f?.name !== 'isReverseEntry' &&
                              Object.keys(f || {}).length > 0
                          )
                          ?.map((field, ind) => (
                            <Fragment key={ind}>
                              {field?.type ===
                              'searchableMultiselectDropdown' ? (
                                <table
                                  className="table table-responsive table-hover"
                                  style={{ marginBottom: '-2px' }}>
                                  <thead className="text-center thead-primary">
                                    <tr>
                                      <th className="p-2 text-white text-wrap w-25">
                                        Recon GL No
                                      </th>
                                      <th className="p-2 text-white w-50">
                                        Recon GL Name
                                      </th>
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {editableItem?.customerMaps?.length > 0 ? (
                                      editableItem?.customerMaps?.map(
                                        (item, index) => (
                                          <tr key={index}>
                                            <td>{`${item?.reconGlNo}`}</td>
                                            <td>{`${item?.reconGlName}`}</td>
                                          </tr>
                                        )
                                      )
                                    ) : (
                                      <tr>
                                        <td
                                          colSpan={3}
                                          className="text-danger text-center">
                                          No Information Found!
                                        </td>{' '}
                                      </tr>
                                    )}
                                  </tbody>
                                </table>
                              ) : (
                                <Col
                                  xs={12}
                                  sm={12}
                                  md={12}
                                  lg={6}
                                  key={field?.name}>
                                  <div className="row">
                                    <div className="col-6 fw-bold">
                                      {field?.label}:
                                    </div>
                                    <div className="col-6 text-break">
                                      {getValue(field?.label)}
                                    </div>
                                  </div>
                                </Col>
                              )}
                            </Fragment>
                          ))}
                      </Row>
                    </fieldset>
                  ))}
                </div>
              </CommonModal>
            )}

            {/*...................... Filter Component  ......................*/}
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

export default Customer;
