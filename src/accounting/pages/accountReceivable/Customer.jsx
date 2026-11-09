// --- third-party packages ---
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row, Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { FaEye } from 'react-icons/fa';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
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
// import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import useListExcelExport from '@accounting/hooks/useListExcelExport';
import useSuggestedCode from '@accounting/hooks/useSuggestedCode';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import {
  allowOnlyPhoneNumber,
  isEmptyObject
} from '@accounting/utils/commonFunc';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { booleanOptions, postingKeyTypes } from '@accounting/utils/constants';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';
import styles from '@accounting/pages/chequeManagement/common.module.css';

// --- other modules ---
// Stepper design replaced by top fields + tabs (see below) - kept commented
// in case the step-by-step flow needs to come back.
// import FormStepper from '@/common/components/FormStepper/FormStepper';
// import SectionTitle from '@/common/components/SectionTitle';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { getActiveBranch } from '@/utilities/localStorage';

const Customer = () => {
  const navigate = useNavigate();
  const location = useLocation();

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
  const [activeTab, setActiveTab] = useState('paymentInfo');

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
        header: 'Group Code',
        accessorKey: 'groupCode',
        filterFn: 'customFilter'
      },
      {
        header: 'Customer Name',
        accessorKey: 'customerName',
        filterFn: 'customFilter'
      },
      {
        header: 'Customer Code',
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
  // const { downloadExcel } = useExcelDownload();
  // const customerExport = API.CUSTOMER_EXPORT;
  // const handleExport = () => {
  //   const fileName = 'Customer';
  //   downloadExcel(customerExport, searchValues, fileName);
  // };

  // Get all customer list
  const { data, isLoading, refetch } = useGET(
    API.GET_LIST_CUSTOMER +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const { handleExport, onFilteredDataChange, onVisibleColumnsChange } =
    useListExcelExport({
      columns,
      rows: data?.data?.data,
      slOffset: size * (page - 1),
      fileName: 'Customer'
    });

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
    ['Customer Code', 'agencyCode'],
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
    setActiveTab('paymentInfo');
    resetFormHandler();
  };

  function handleCloseModal() {
    setShowModal(false);
  }

  const resetFormHandler = () => {
    reset();
  };

  // The stepper's Clear button used to clear only the step the user was
  // looking at. With tabs, Clear now resets the whole form via
  // resetFormHandler - kept commented rather than deleted in case
  // per-step/per-tab clearing needs to come back.
  // const clearCurrentStepHandler = (fieldNames = []) => {
  //   if (!fieldNames?.length) {
  //     resetFormHandler();
  //     return;
  //   }
  //   fieldNames.forEach((fieldName) => resetField(fieldName));
  // };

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
    getValues,
    clearErrors,
    // trigger, resetField - only used by the old stepper flow, see
    // clearCurrentStepHandler above
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onChange',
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

  // Add mode only: pre-fill Customer Code with the backend's suggestion. It
  // stays editable - see useSuggestedCode.
  const { applySuggestion: applySuggestedCode } = useSuggestedCode({
    endpoint: API.GENERATE_CUSTOMER_CODE,
    responseKey: 'agencyCode',
    fieldName: 'agencyCode',
    enabled: isAdd && !isUpdating,
    getValues,
    setValue
  });

  // Clear returns the add form to how it opened, suggested code included.
  // Kept apart from resetFormHandler, which modalClose also uses.
  const clearFormHandler = () => {
    resetFormHandler();
    applySuggestedCode();
  };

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
      // customerGroupId is now a Partner Group GUID, not an int PK - parseInt
      // would always yield NaN/null here (see [[api-payload-guards]]'s
      // int-ID -> GUID migration note).
      customerGroupId: data?.customerGroupId || null,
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
  // const { data: customerGroupOptions } = useGET(API.CUSTOMER_GROUPS_DD);
  // Customer groups are now Partner Groups scoped to partnerType 2 (Customer).
  // This shares its query key with the modal's own GrDropDown fetch below, so
  // leaving it unconditioned would fire the request on every page load even
  // though the modal's fetch is gated - only fetch once the search filter or
  // the Add/Update modal is actually open.
  const { data: customerGroupOptions } = useGET(
    API.PARTNER_GROUP_DROPDOWN,
    { partnerType: postingKeyTypes.Customer },
    isAdd || searchLayout
  );

  // const { data: GrDropDown } = useGET(
  //   API.CUSTOMER_GROUPS_DD,
  //   null,
  //   isAdd ? true : false
  // );
  const { data: GrDropDown, refetch: refetchGroupsDropDown } = useGET(
    API.PARTNER_GROUP_DROPDOWN,
    { partnerType: postingKeyTypes.Customer },
    isAdd ? true : false
  );
  const GroupsDropDown =
    GrDropDown?.data?.length > 0
      ? GrDropDown?.data?.map((gr) => ({
          name: gr?.groupCode ? `${gr.name} (${gr.groupCode})` : `${gr.name}`,
          id: gr.id
        }))
      : [];

  // Same list, reshaped to react-select's {value, label} contract for the
  // Group field's creatable dropdown (AccCreatableSelectInputController
  // doesn't support the dataLabel/dataValue convention the plain `dropdown`
  // type uses).
  const groupCreatableOptions = GroupsDropDown.map((gr) => ({
    value: gr.id,
    label: gr.name
  }));

  // "Create" on the Group field means actually persisting a new Partner
  // Group (scoped to partnerType 2, same as the rest of this page) rather
  // than just storing the typed text locally - a typed name with no real id
  // would fail the backend's customerGroupId FK. On success, select the new
  // group and refresh the list so it shows up as a real option from then on.
  //
  // "Create and Edit" persists the same way but does NOT select it here -
  // instead it takes the newly-created group's id and navigates to the
  // Partner Group page with that id, where the full edit form opens for it.
  // pendingGroupActionRef tracks which of the two menu rows triggered the
  // create, since both share the same usePost mutation/onSuccess.
  const pendingGroupActionRef = useRef('select');

  // "Create and Edit" asks for confirmation first, since it discards
  // whatever is currently filled in on this Customer form - the typed group
  // name is held here until the user confirms via the modal below.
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

    if (data?.id) setValue('customerGroupId', data.id, { shouldDirty: true });
  };

  const { mutate: addPartnerGroup, isLoading: addGroupInProgress } = usePost(
    API.ADD_PARTNER_GROUP,
    onGroupCreateSuccess
  );

  // Every new group needs a backend-generated code (sent as `groupCode`).
  // It is requested when the Customer form opens and held in a temp ref (not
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
      partnerType: postingKeyTypes.Customer,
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
          // Creatable: typing a name with no match offers "Create <name>",
          // which actually persists a new Partner Group (partnerType 2) -
          // see handleCreateGroup/onGroupCreateSuccess above.
          type: 'creatableSearchableDropdown',
          placeholder: 'Select or create a Group',
          options: groupCreatableOptions,
          onCreateOption: handleCreateGroup,
          onCreateAndEdit: handleCreateAndEditGroup,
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
          label: 'Customer Code',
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
              // label: 'Create Supplier',
              // name: 'isReverseEntry',
              // type: 'checkbox',
              // text: 'Yes'
            },
        {
          label: 'Recon GL Map',
          type: 'searchableMultiselectDropdown',
          name: 'reconGlIds',
          dataLabel: 'name',
          dataValue: 'id',
          options: sanitizedReconList
        }
      ]
    },
    {
      id: 2,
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
      id: 3,
      name: 'contactInfo',
      title: 'Contact Information',
      fields: [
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
        },
        {
          label: 'Address',
          name: 'address',
          type: 'textarea',
          placeholder: 'Enter Address'
        }
      ]
    }
  ];

  // Stepper is no longer used (design changed to top fields + tabs, see
  // below) - kept commented rather than deleted along with the FormStepper
  // usage itself, in case the step-by-step flow needs to come back.
  // const visibleSteps = sections
  //   .map((section) => {
  //     const visibleFields = visibleFieldsOf(section);
  //     return {
  //       ...section,
  //       visibleFields,
  //       fieldNames: visibleFields.map((field) => field?.name).filter(Boolean)
  //     };
  //   })
  //   .filter((section) => section.visibleFields.length > 0);

  // Top-of-modal fields (always visible, not part of any tab) - the same
  // fields the old "Customer Information" step showed, in display order,
  // including the "Create Supplier" checkbox (isReverseEntry).
  const customerInfoSection = sections.find(
    (section) => section?.name === 'customerInfo'
  );
  const TOP_FIELD_NAMES = [
    'customerGroupId',
    'customerName',
    'agencyCode',
    'accountManager',
    'reconGlIds',
    'status',
    'isReverseEntry'
  ];
  const topFields = TOP_FIELD_NAMES.map((name) =>
    customerInfoSection?.fields?.find((field) => field?.name === name)
  ).filter(Boolean);

  // The remaining sections (Payment / Contact) now render as tabs instead
  // of stepper steps.
  const tabSections = sections.filter(
    (section) => section?.name !== 'customerInfo'
  );

  // Shared field-render block - was previously inlined once inside
  // FormStepper's renderStep; extracted so both the always-visible top
  // fields and the tab fields can reuse the exact same rendering logic.
  // `colClassOverride` lets the top area / tabs force a strict 3-per-row
  // grid regardless of `fieldColClass`'s type-based sizing (e.g. Recon GL
  // Map, a searchableMultiselectDropdown, would otherwise always take
  // col-12).
  const renderField = (field, colClassOverride) => (
    <div
      className={colClassOverride ?? fieldColClass(field)}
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
          {...(field?.type === 'checkboxGroup' && {
            dataLabel: field?.dataLabel,
            dataValue: field?.dataValue,
            options: field?.options,
            height: 70
          })}
          {...(field?.type === 'searchableMultiselectDropdown' && {
            dataLabel: field?.dataLabel,
            dataValue: field?.dataValue,
            options: field?.options
          })}
          {...(field?.type === 'dropdown' && {
            dataLabel: field?.dataLabel,
            dataValue: field?.dataValue,
            options: field?.options,
            getSelectedValue: (data) =>
              getSelectedValueFromDropDown(data, field?.name)
          })}
          {...(field?.type === 'text' &&
            field?.isPhone && {
              onKeyPress: (e) => allowOnlyPhoneNumber(e)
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
          {...(field?.type === 'creatableSearchableDropdown' && {
            options: field?.options,
            onCreateOption: field?.onCreateOption,
            onCreateAndEdit: field?.onCreateAndEdit
          })}
        />
        {/* {field?.type === 'autocomplete' && (
          <Button
            type="button"
            className="position-absolute end-0 bottom-0 p-2"
            variant="outline-success"
            onClick={() => {
              setShowModal(true);
            }}>
            <BiSearch size={25} />
          </Button>
        )} */}
      </div>
    </div>
  );

  const searchFields = [
    {
      label: 'Group',
      name: 'customerGroupId',
      isSearchable: true,
      type: 'searchableDropdown',
      options:
        customerGroupOptions?.data?.map((gr) => ({
          ...gr,
          name: gr?.groupCode ? `${gr.name} (${gr.groupCode})` : gr?.name
        })) || [],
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
      label: 'Customer Code',
      name: 'agencyCode',
      type: 'text',
      placeholder: 'Enter Customer Code'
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
                  showCloseButton
                  style={
                    showCreateAndEditConfirm
                      ? { filter: 'blur(4px)', pointerEvents: 'none' }
                      : undefined
                  }>
                  <div className="form-validation">
                    <form onSubmit={handleSubmit(onSubmit)}>
                      <div className="row g-3 mb-3">
                        {topFields.map((field) =>
                          renderField(field, 'col-12 col-md-4')
                        )}
                      </div>

                      <Tabs
                        activeKey={activeTab}
                        onSelect={(selectedTab) =>
                          setActiveTab(selectedTab ?? tabSections[0]?.name)
                        }
                        className="mb-3">
                        {tabSections.map((section) => (
                          <Tab
                            key={section?.id}
                            eventKey={section?.name}
                            title={section?.title}>
                            <div className="row g-3">
                              {visibleFieldsOf(section).map((field) =>
                                renderField(
                                  field,
                                  field?.type === 'textarea'
                                    ? 'col-12'
                                    : 'col-12 col-md-4'
                                )
                              )}
                            </div>
                          </Tab>
                        ))}
                      </Tabs>

                      <div className="d-flex justify-content-end gap-3 mt-3">
                        <Button
                          type="button"
                          variant="danger"
                          disabled={
                            addInProgress || isCustomerUpdating || !isDirty
                          }
                          onClick={clearFormHandler}>
                          {FORM_TEXTS.CLEAR}
                        </Button>
                        <Button
                          type="submit"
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

                {/*............ Create and Edit Group confirmation ............*/}
                <CommonModal
                  show={showCreateAndEditConfirm}
                  onClose={cancelCreateAndEditGroup}
                  showCloseButton
                  title="Create and Edit Group">
                  <p className="mb-4">
                    This Customer will not be created. You will be redirected
                    to Partner Group to edit the new group. Do you want to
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

export default Customer;
