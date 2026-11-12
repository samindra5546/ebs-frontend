// --- third-party packages ---
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row, Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import SupplierValidationSchema from '@accounting/components/centralconfiguration/validation/supplierValidationSchema';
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
import { postingKeyTypes } from '@accounting/utils/constants';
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

const Supplier = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { SUPPLIER_TITLE_TEXT, TITLE_TEXT, SUPPLIER_LIST } =
    BREADCRUMB_TEXT.accPayable;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isOperatingSupplier, setIsOperatingSupplier] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [showModal, setShowModal] = useState(false);
  const [isView, setIsView] = useState(false);
  const [activeTab, setActiveTab] = useState('bankInfo');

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
      { header: 'Group', accessorKey: 'groupName', filterFn: 'customFilter' },
      {
        header: 'Group Code',
        accessorKey: 'groupCode',
        filterFn: 'customFilter'
      },
      {
        header: 'Supplier Name',
        accessorKey: 'name',
        filterFn: 'customFilter'
      },
      {
        header: 'Supplier Code',
        accessorKey: 'supplierCode',
        filterFn: 'customFilter'
      },
      {
        header: 'Mobile',
        accessorKey: 'mobileNumber',
        filterFn: 'customFilter'
      },
      {
        header: 'Contact Person',
        accessorKey: 'contactPerson',
        filterFn: 'customFilter'
      },
      {
        header: 'Cheque Name',
        accessorKey: 'chequeName',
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

  const handleAddBtn = () => {
    setValue('status', true, { shouldDirty: true });
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setIsView(false);
    setEditableItem({});
    setActiveTab('bankInfo');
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

  const { data: reconGLList } = useGET(
    `${API.SP_CODE_DD}`,
    {
      reconGLFor: 1,
      branchIds: activeBranch?.branchId ?? null
    },
    isAdd || searchLayout ? true : false
  );

  const sanitizedReconList = reconGLList?.data?.map((item) => ({
    label: `(${item?.code}) ${item?.name}`,
    value: item?.id
  }));

  const initialValues = {
    groupId: '',
    name: '',
    supplierNumber: '',
    supplierCode: '',
    chequeName: '',
    chartOfParentAccountId: null,
    accName: '',
    accountNo: '',
    address: '',
    mobileNumber: '',
    emailAddress: '',
    contactPerson: '',
    reconGlIds: [],
    tinNumber: '',
    routingNumber: '',
    bankId: null,
    branchId: null,
    bankAccountId: null,
    bankAccountName: '',
    withHoldingTaxType: '',
    withHoldingTaxCode: '',
    currencyInformationId: null,
    binNumber: '',
    department: '',
    designation: '',
    paymentTerms: '',
    isReverseEntry: false,
    status: true
  };

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    getValues,
    clearErrors,
    // trigger, resetField - only used by the old stepper flow, see
    // clearCurrentStepHandler above
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(SupplierValidationSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editableItem)
      ? initialValues
      : {
          name: editableItem?.name ?? '',
          supplierNumber: editableItem?.supplierNumber ?? '',
          chequeName: editableItem?.chequeName ?? '',
          groupId: editableItem?.groupId?.toString() ?? '',

          chartOfParentAccountId: editableItem?.reconGlId ?? '',
          accName: editableItem?.reconGlName ?? '',
          accountNo: editableItem?.reconGlNo ?? '',

          address: editableItem?.address ?? '',
          mobileNumber: editableItem?.mobileNumber ?? '',
          emailAddress: editableItem?.emailAddress ?? '',
          contactPerson: editableItem?.contactPerson ?? '',
          tinNumber: editableItem?.tinNumber ?? '',

          routingNumber: editableItem?.routingNumber ?? '',
          bankId: editableItem?.bankId ?? null,
          branchId: editableItem?.bankBranchId ?? null,
          bankAccountId: editableItem?.bankAccountId ?? null,
          bankAccountName: editableItem?.bankAccountName ?? '',

          reconGlIds: editableItem.supplierMaps.map((i) => ({
            label: i.reconGlName,
            value: i.reconGlId
          })),

          withHoldingTaxType:
            editableItem?.withHoldingTaxType?.toString() ?? '',
          withHoldingTaxCode:
            editableItem?.withHoldingTaxCode?.toString() ?? '',
          currencyInformationId: editableItem?.currencyInformationId ?? null,
          binNumber: editableItem?.binNumber ?? '',
          ...(isUpdating && editableItem?.hasReverseEntry
            ? {}
            : { isReverseEntry: false }),

          department: editableItem?.department ?? '',
          designation: editableItem?.designation ?? '',
          paymentTerms: editableItem?.paymentTerms?.toString() ?? '',
          supplierCode: editableItem?.supplierCode || '',
          status: !!editableItem?.status
        }
  });

  // Add mode only: pre-fill Supplier Code with the backend's suggestion. It
  // stays editable - see useSuggestedCode.
  const { applySuggestion: applySuggestedCode } = useSuggestedCode({
    endpoint: API.GENERATE_SUPPLIER_CODE,
    responseKey: 'supplierCode',
    fieldName: 'supplierCode',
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

  //add supplier
  const supplierAdd = API.ADD_SUPPLIER;
  const { mutate, isLoading: addInProgress } = usePost(supplierAdd, onSuccess);

  //update supplier
  const supplierUpdate = API.UPDATE_SUPPLIER;
  const { mutate: SupplierUpdate, isLoading: isSupplierUpdating } = usePut(
    supplierUpdate,
    onSuccess
  );

  //delete supplier
  const deleteSupplier = API.DELETE_SUPPLIER;
  const { mutate: SupplierDelete } = useDelete(deleteSupplier, onSuccess);

  const onSubmit = (data) => {
    if (data?.bankId && !data?.bankAccountId) {
      notifyError('Bank Account Information is required');
      // The rule belongs to Bank Information - send the user to the tab
      // that can actually be fixed.
      setActiveTab('bankInfo');
      return;
    }

    const formData = {
      reconGlIds: data?.reconGlIds.map((i) => i.value),
      name: data?.name ?? '',
      chequeName: data?.chequeName ?? '',
      // groupId is now a Partner Group GUID, not an int PK - parseInt would
      // always yield NaN/null here (see [[api-payload-guards]]'s int-ID ->
      // GUID migration note).
      groupId: data?.groupId || null,
      reconGlId: data?.chartOfParentAccountId ?? null,
      bankAccountId: data?.bankAccountId ?? null,
      address: data?.address ?? '',
      mobileNumber: data?.mobileNumber ?? '',
      emailAddress: data?.emailAddress ?? '',
      contactPerson: data?.contactPerson ?? '',
      tinNumber: data?.tinNumber ?? '',
      withHoldingTaxType:
        parseInt(data?.withHoldingTaxType) > 0
          ? parseInt(data?.withHoldingTaxType)
          : null,
      withHoldingTaxCode:
        parseInt(data?.withHoldingTaxCode) > 0
          ? parseInt(data?.withHoldingTaxCode)
          : null,
      currencyInformationId: data?.currencyInformationId ?? null,
      paymentTerms:
        parseInt(data?.paymentTerms) > 0 ? parseInt(data?.paymentTerms) : null,
      binNumber: data?.binNumber ?? '',
      designation: data?.designation ?? '',
      department: data?.department ?? '',
      supplierCode: data?.supplierCode || '',
      status: Boolean(data?.status),
      isReverseEntry: Boolean(data?.isReverseEntry)
    };

    if (isUpdating) {
      SupplierUpdate({ id: editableItem?.id, ...formData });
    } else mutate({ ...formData });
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

  //export supplier list
  // const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  // const supplierDownload = API.DOWNLOAD_SUPPLIER;
  // const handleExport = () => {
  //   const fileName = 'Suppliers';
  //   downloadExcel(
  //     supplierDownload,
  //     { ...searchValues, isOperatingSupplier: isOperatingSupplier },
  //     fileName
  //   );
  // };

  // Get all supplier list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GET_LIST_SUPPLIER +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}&isOperatingSupplier=${isOperatingSupplier}`,
    searchValues,
    hasViewPermission
  );

  const { handleExport, onFilteredDataChange, onVisibleColumnsChange } =
    useListExcelExport({
      columns,
      rows: data?.data?.data,
      slOffset: size * (page - 1),
      fileName: 'Suppliers'
    });

  //all drop downs
  // const { data: groupDropDown } = useGET(API.SUPPLIER_GROUPS_DD);
  // Supplier groups are now Partner Groups scoped to partnerType 1 (Supplier/Vendor).
  // This shares its query key with the modal's own GrDropDown fetch below, so
  // leaving it unconditioned would fire the request on every page load even
  // though the modal's fetch is gated - only fetch once the search filter or
  // the Add/Update modal is actually open.
  const { data: groupDropDown } = useGET(
    API.PARTNER_GROUP_DROPDOWN,
    { partnerType: postingKeyTypes.Vendor },
    isAdd || searchLayout
  );

  //----------------------------- groups -----------------------------
  // const { data: GrDropDown } = useGET(
  //   API.SUPPLIER_GROUPS_DD,
  //   null,
  //   isAdd ? true : false
  // );
  const { data: GrDropDown, refetch: refetchGroupsDropDown } = useGET(
    API.PARTNER_GROUP_DROPDOWN,
    { partnerType: postingKeyTypes.Vendor },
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
  // Group (scoped to partnerType 1, same as the rest of this page) rather
  // than just storing the typed text locally - a typed name with no real id
  // would fail the backend's groupId FK. On success, select the new group and
  // refresh the list so it shows up as a real option from then on.
  //
  // "Create and Edit" persists the same way but does NOT select it here -
  // instead it takes the newly-created group's id and navigates to the
  // Partner Group page with that id, where the full edit form opens for it.
  // pendingGroupActionRef tracks which of the two menu rows triggered the
  // create, since both share the same usePost mutation/onSuccess.
  const pendingGroupActionRef = useRef('select');

  // "Create and Edit" asks for confirmation first, since it discards
  // whatever is currently filled in on this Supplier form - the typed group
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

    if (data?.id) setValue('groupId', data.id, { shouldDirty: true });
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
      partnerType: postingKeyTypes.Vendor,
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
  //----------------------------- tax codes -----------------------------
  const { data: TaxCodes } = useGET(
    API.TAX_CODE_DD,
    null,
    isAdd ? true : false
  );
  const TaxCodesDropDown =
    TaxCodes?.data?.length > 0
      ? TaxCodes?.data?.map((taxCode) => ({
          name: `${taxCode.name}`,
          id: taxCode.id
        }))
      : [];
  //----------------------------- tax types -----------------------------
  const { data: TaxTypes } = useGET(
    API.TAX_TYPE_DD,
    null,
    isAdd ? true : false
  );
  const TaxTypesDropDown =
    TaxTypes?.data?.length > 0
      ? TaxTypes?.data?.map((taxType) => ({
          name: `${taxType.name}`,
          id: taxType.id
        }))
      : [];
  //----------------------------- banks -----------------------------
  const { data: BankDropDown } = useGET(
    API.DROPDOWN_BANK,
    null,
    isAdd ? true : false
  );
  const { data: BranchDropDown } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}`,
    null,
    isAdd && watch('bankId') ? true : false
  );
  const { data: AccountDropDown } = useGET(
    `${API.DROPDOWN_ACCOUNT}/?branchId=${watch('branchId') ?? ''}`,
    null,
    isAdd && watch('branchId') ? true : false
  );

  const BranchWiseAccountList =
    AccountDropDown?.data?.length > 0
      ? AccountDropDown?.data?.map((acc) => ({
          name: `${acc.code} (${acc.name})`,
          id: acc.id,
          bankAccountName: acc.name
        }))
      : [];

  const { data: BranchDetails } = useGET(
    `${API.BANK_BRANCH_ID}/${watch('branchId') ?? ''}`,
    null,
    isAdd && watch('branchId') ? true : false
  );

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
    if (isEmptyObject(data)) {
      if (field === 'groupId') {
        setValue('groupId', '', { shouldDirty: true });
        setValue('department', '', { shouldDirty: true });
        setValue('designation', '', { shouldDirty: true });
        setValue('accountNo', '', { shouldDirty: true });
        setValue('accName', '', { shouldDirty: true });
        setValue('chartOfParentAccountId', '', { shouldDirty: true });
      }

      if (field === 'bankId') {
        setValue('branchId', '', { shouldDirty: true });
        setValue('bankAccountId', '', { shouldDirty: true });
        setValue('bankAccountName', '', { shouldDirty: true });
        setValue('routingNumber', '', { shouldDirty: true });
      }

      if (field === 'branchId') {
        setValue('bankAccountId', '', { shouldDirty: true });
        setValue('bankAccountName', '', { shouldDirty: true });
      }
    }

    if (isUpdating && field === 'groupId') {
      setValue('department', editableItem?.department || '', {
        shouldDirty: true
      });
      setValue('designation', editableItem?.designation || '', {
        shouldDirty: true
      });
    }

    if (field === 'bankAccountId')
      setValue('bankAccountName', data?.bankAccountName, {
        shouldDirty: true
      });
  };

  const handleView = (data) => {
    setIsAdd(false);
    setIsUpdating(false);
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
    ['Group', 'groupName'],
    ['Name', 'name'],
    ['Cheque Name', 'chequeName'],
    ['Designation', 'designation'],
    ['Department', 'department'],
    ['Status', 'status'],

    ['Recon GL Code', 'reconGlNo'],
    ['GL Name', 'reconGlName'],

    ['Address', 'address'],
    ['Mobile Number', 'mobileNumber'],
    ['Contact Person', 'contactPerson'],
    ['E-mail', 'emailAddress'],

    ['Bank', 'bankName'],
    ['Branch', 'bankBranchName'],
    ['Account', 'bankAccountNumber'],
    ['Routing Number', 'routingNumber'],
    ['Account Name', 'bankAccountName'],

    ['TIN Number', 'tinNumber'],
    ['Withholding Tax Type', 'withHoldingTaxTypeName'],
    ['Payment Terms', 'paymentTermsName'],
    ['Withholding Tax Code', 'withHoldingTaxCodeName'],
    ['BIN Number', 'binNumber'],
    ['Currency', 'currencyCode'],
    ['Supplier Code', 'supplierCode']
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
          SupplierDelete(id);
        }
      });
    }
  };

  useEffect(() => {
    setValue('routingNumber', BranchDetails?.data?.routingNumber || '', {
      shouldDirty: true
    });
  }, [BranchDetails]);

  const actionIcons = [
    {
      icon: <FaEye color="white" size={16} />, // View icon
      handler: handleView,
      bgColor: 'btn-success',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: () => true
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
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
    section?.fields
      ?.filter((field) => Object.keys(field ?? {}).length > 0)
      ?.filter((field) => {
        const selectedGroupId = parseInt(watch('groupId'));

        if (selectedGroupId === 3) {
          return (
            field?.name === 'department' ||
            field?.name === 'designation' ||
            field?.name !== 'agencyCode'
          );
        } else if (selectedGroupId === 2) {
          return (
            field?.name === 'agencyCode' ||
            (field?.name !== 'department' && field?.name !== 'designation')
          );
        } else {
          return (
            field?.name !== 'department' &&
            field?.name !== 'designation' &&
            field?.name !== 'agencyCode'
          );
        }
      }) ?? [];

  const sections = [
    {
      id: 1,
      name: 'supplierInfo',
      title: 'Supplier Information',
      fields: [
        {
          label: 'Group',
          name: 'groupId',
          // Creatable: typing a name with no match offers "Create <name>",
          // which actually persists a new Partner Group (partnerType 1) -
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
          name: 'name',
          type: 'text',
          placeholder: 'Enter Name',
          required: true
        },
        {
          label: 'Cheque Name',
          name: 'chequeName',
          type: 'text',
          placeholder: 'Enter Cheque Name'
          // required: true
        },
        {
          label: 'Designation',
          name: 'designation',
          type: 'text',
          placeholder: 'Enter Designation',
          required: false
        },
        {
          label: 'Department',
          name: 'department',
          type: 'text',
          placeholder: 'Enter Department',
          required: false
        },
        {
          label: 'Supplier Code',
          name: 'supplierCode',
          type: 'text',
          placeholder: 'Enter Supplier Code',
          required: true
        },
        {
          label: 'Status',
          name: 'status',
          type: 'status'
        },
        isUpdating && editableItem?.hasReverseEntry === true
          ? {}
          : {
              // label: 'Create Customer',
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
    // {
    //   id: 2,
    //   name: 'taxPaymentInfo',
    //   title: 'Tax Payment Information',
    //   fields: [
    //     //   {
    //     //     label: 'Amount In Words: ',
    //     //     name: 'amountInWords',
    //     //     type: 'labelText',
    //     //     placeholder: 'Total Amount In Words',
    //     //     disabled: true
    //     //   },
    //     // {
    //     //   label: 'Attachments:',
    //     //   name: 'files',
    //     //   type: 'attachments'
    //     // },
    //     {
    //       label: 'TIN Number',
    //       name: 'tinNumber',
    //       type: 'text',
    //       placeholder: 'Enter TIN Number'
    //       // required: true,
    //     },
    //     {
    //       label: 'Withholding Tax Type',
    //       name: 'withHoldingTaxType',
    //       type: 'dropdown',
    //       placeholder: 'Select One',
    //       options: TaxTypesDropDown,
    //       dataLabel: 'name',
    //       dataValue: 'id'
    //       // required: true
    //     },
    //     {
    //       label: 'Payment Terms',
    //       name: 'paymentTerms',
    //       type: 'dropdown',
    //       placeholder: 'Select One',
    //       options: TermsDropDown,
    //       dataLabel: 'name',
    //       dataValue: 'id'
    //       // required: true
    //     },
    //     {
    //       label: 'Withholding Tax Code',
    //       name: 'withHoldingTaxCode',
    //       type: 'dropdown',
    //       placeholder: 'Select One',
    //       options: TaxCodesDropDown,
    //       dataLabel: 'name',
    //       dataValue: 'id'
    //       // required: true
    //     },
    //     {
    //       label: 'BIN Number',
    //       name: 'binNumber',
    //       type: 'text',
    //       placeholder: 'Enter BIN Number'
    //       // required: true,
    //     },
    //     {
    //       label: 'Currency',
    //       name: 'currencyInformationId',
    //       type: 'dropdown',
    //       placeholder: 'Select One',
    //       options: CurrencyDropDown,
    //       dataLabel: 'name',
    //       dataValue: 'id'
    //       // required: true
    //     }
    //   ]
    // },
    {
      id: 2,
      name: 'bankInfo',
      title: 'Bank Information',
      fields: [
        {
          label: 'Bank',
          name: 'bankId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: BankDropDown?.data,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Branch',
          name: 'branchId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: BranchDropDown?.data,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Account',
          name: 'bankAccountId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: BranchWiseAccountList,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Routing Number',
          name: 'routingNumber',
          type: 'text',
          placeholder: 'Routing Number',
          disabled: true
        },
        {
          label: 'Account Name',
          name: 'bankAccountName',
          type: 'text',
          placeholder: 'Select Account',
          disabled: true
        }
      ]
    },
    {
      id: 3,
      name: 'contactInfo',
      title: 'Contact Information',
      fields: [
        {
          label: 'Mobile Number',
          name: 'mobileNumber',
          type: 'text',
          placeholder: 'Enter Mobile Number',
          isPhone: true
        },
        {
          label: 'Contact Person',
          name: 'contactPerson',
          type: 'text',
          placeholder: 'Enter Contact Name'
        },
        {
          label: 'E-mail',
          name: 'emailAddress',
          type: 'text',
          placeholder: 'Enter E-mail'
          // required: true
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
  // const stepperRef = useRef(null);

  // Validation must run against VISIBLE fields only. `visibleFieldsOf` hides
  // department/designation based on groupId, and triggering a hidden required
  // field would block Next with an error the user cannot see or fix.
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

  // Top-of-modal fields (always visible, not part of any tab) - a fixed
  // subset of the old "Supplier Information" step, in display order.
  const supplierInfoSection = sections.find(
    (section) => section?.name === 'supplierInfo'
  );
  const TOP_FIELD_NAMES = [
    'groupId',
    'name',
    'supplierCode',
    'status',
    'reconGlIds',
    'chequeName'
  ];
  const topFields = TOP_FIELD_NAMES.map((name) =>
    supplierInfoSection?.fields?.find((field) => field?.name === name)
  ).filter(Boolean);

  // The remaining sections (Tax Payment / Bank / Contact) now render as
  // tabs instead of stepper steps.
  const tabSections = sections.filter(
    (section) => section?.name !== 'supplierInfo'
  );

  // Shared field-render block - was previously inlined once inside
  // FormStepper's renderStep; extracted so both the always-visible top
  // fields and the tab fields can reuse the exact same rendering logic.
  // `colClassOverride` lets the top area force a strict 3-per-row grid
  // regardless of `fieldColClass`'s type-based sizing (e.g. Recon GL Map,
  // a searchableMultiselectDropdown, would otherwise always take col-12).
  const renderField = (field, colClassOverride) => (
    <div className={colClassOverride ?? fieldColClass(field)} key={field?.name}>
      <div
        className={`${field?.type === 'autocomplete' ? 'position-relative' : ''}`}>
        <CommonInputFields
          type={field?.type}
          name={field?.name}
          label={field?.label}
          placeholder={field?.placeholder}
          disabled={field?.disabled}
          required={field?.required}
          control={control}
          errors={errors}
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
              `?isActive=true&isReconGL=true&reconGLFor=vendor&glCode=`,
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
      name: 'groupId',
      isSearchable: true,
      type: 'searchableDropdown',
      placeholder: 'Select Group',
      options:
        groupDropDown?.data?.map((gr) => ({
          ...gr,
          name: gr?.groupCode ? `${gr.name} (${gr.groupCode})` : gr?.name
        })) || []
    },
    {
      label: 'Supplier Name',
      name: 'supplierName',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Supplier Code',
      name: 'supplierCode',
      type: 'text',
      placeholder: 'Enter Supplier Code'
    },
    {
      label: 'Supplier Mobile',
      name: 'mobileNumber',
      type: 'text',
      placeholder: 'Enter Mobile Number'
    },
    {
      label: 'Cheque Name',
      name: 'chequeName',
      type: 'text',
      placeholder: 'Enter Cheque Name'
    },
    {
      label: 'Status',
      name: 'status',
      type: 'status',
      placeholder: 'Select status'
    }
  ];

  const operatingSuppliers = 'Airline Suppliers';
  const otherSuppliers = 'Other Suppliers';
  const myTable = (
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
  );

  return (
    <>
      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={SUPPLIER_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={SUPPLIER_LIST}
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
                  title={`${isUpdating ? 'Update' : 'Add'} Supplier`}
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
                            addInProgress || isSupplierUpdating || !isDirty
                          }
                          onClick={clearFormHandler}>
                          {FORM_TEXTS.CLEAR}
                        </Button>
                        <Button
                          type="submit"
                          variant="success"
                          disabled={
                            addInProgress || isSupplierUpdating || !isDirty
                          }>
                          {FORM_TEXTS.SUBMIT}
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
                  status={true}
                  customQuery="&isReconGL=true&reconGLFor=vendor"
                  //   {...(currentTab !== SUPPLIER_TAB_NAME && {
                  //     allowedTransaction: 'A'
                  //   })}
                />

                {/*............ Create and Edit Group confirmation ............*/}
                <CommonModal
                  show={showCreateAndEditConfirm}
                  onClose={cancelCreateAndEditGroup}
                  showCloseButton
                  title="Create and Edit Group">
                  <p className="mb-4">
                    This Supplier will not be created. You will be redirected to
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

            {/*...................... View Supplier ......................*/}
            {isView && (
              <CommonModal show={true} size={'xl'}>
                <div className="d-flex justify-content-between">
                  <h3 className="mb-3">{`Supplier Details`}</h3>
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
                      key={item?.id + index}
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
                          ?.map((field, filedIndex) => (
                            <Fragment key={filedIndex}>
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
                                    {editableItem?.supplierMaps?.length > 0 ? (
                                      editableItem?.supplierMaps?.map(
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
                                          colSpan={2}
                                          className="text-danger text-center">
                                          No Information Found!
                                        </td>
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
                                  <div
                                    // style={{ border: '1px solid red' }}
                                    className="row">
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
              {hasViewPermission ? <>{myTable}</> : <UnauthorizedError />}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Supplier;
