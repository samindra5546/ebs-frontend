// --- third-party packages ---
import { Fragment, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonFormLayout from '@accounting/components/common/CommonFormLayout';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useDelete from '@accounting/hooks/use-delete';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import {
  allowOnlyIntegerNumber,
  isEmptyObject
} from '@accounting/utils/commonFunc';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';
import {
  checkForConfirmation,
  toPositiveIntOrNull
} from '@accounting/utils/other-text';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';

const ValidationSchema = yup
  .object({
    currencyId: yup.string().trim().required('This field is mandatory'),
    countryId: yup.string().trim().required('This field is mandatory'),
    branchTypeId: yup.string().trim().required('This field is mandatory'),
    name: yup
      .string()
      .trim()
      .max(100, 'Maximum 100 characters allowed')
      .required('Name is mandatory'),
    branchCode: yup
      .string()
      .trim()
      .max(3, 'Maximum 3 characters allowed')
      .required('Branch Code is mandatory')
  })
  .required();

const { BRANCH_TXT, BRANCH_LIST_TXT, CONFIG_TITLE_TXT } =
  BREADCRUMB_TEXT.config;

const BranchSetup = () => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const [isAdd, setIsAdd] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});

  const { data: CountryDropdown } = useGET(API.Country_DD);
  const { data: CurrencyDropdown } = useGET(API.DropdownForCurrency);
  const { data: BranchTypeDropdown } = useGET(API.GetDropdownForBranchTypes);

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const {
    hasViewPermission,
    hasDownloadPermission,
    hasAddPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { companyInfo } = useUserContext();
  const isMultiBranch = Boolean(companyInfo?.isMultiBranch);

  const headings = [
    { label: 'Branch Code', key: 'branchCode' },
    { label: 'Branch Type', key: 'branchTypeName' },
    { label: 'Branch Name', key: 'name' },
    { label: 'Country', key: 'country' },
    { label: 'Currency', key: 'currency' },
    { label: 'Address', key: 'address' },
    { label: 'Mobile', key: 'mobileNo' },
    { label: 'Remarks', key: 'remarks' },
    {
      label: 'Status',
      className: 'text-center',
      key: 'isActive',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text="Inactive" placement="top">
              ❌
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text="Active" placement="top">
              ✔️
            </CommonTooltip>
          );
        }
      }
    }
  ];

  const searchFields = [
    {
      label: 'Branch code',
      name: 'branchCode',
      type: 'text',
      placeholder: 'Enter Branch code'
    },
    {
      label: 'Branch Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter branch name'
    },
    {
      label: 'Branch Type',
      name: 'branchTypeId',
      type: 'searchableDropdown',
      placeholder: 'Select Country',
      options: BranchTypeDropdown?.data,
      isSearchable: true
    },
    {
      label: 'Country',
      name: 'countryId',
      type: 'searchableDropdown',
      placeholder: 'Select Country',
      options: CountryDropdown?.data,
      isSearchable: true
    },
    {
      label: 'Currency',
      name: 'currencyId',
      type: 'searchableDropdown',
      placeholder: 'Select Currency',
      options: CurrencyDropdown?.data,
      isSearchable: true
    }
  ];

  const initialValues = {
    name: '',
    branchCode: '',
    address: '',
    countryId: null,
    mobileNo: '',
    vatRegNo: '',
    tinNo: '',
    isActive: true,
    currencyId: null,
    location: '',
    remarks: '',
    branchTypeId: null
  };

  const fields = [
    {
      label: 'Branch Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Name',
      required: true
    },
    {
      label: 'Branch Code',
      name: 'branchCode',
      type: 'text',
      placeholder: 'Enter Code',
      required: true,
      maxLength: 3
    },
    {
      label: 'VAT Reg. No.',
      name: 'vatRegNo',
      type: 'text',
      placeholder: 'Enter Registration',
      maxLength: 70
    },
    {
      label: 'TIN No.',
      name: 'tinNo',
      type: 'text',
      placeholder: 'Tax Identification Number',
      maxLength: 70
    },
    {
      label: 'Country',
      name: 'countryId',
      type: 'searchableDropdown',
      placeholder: 'Select Country',
      options: CountryDropdown?.data,
      required: true
    },
    {
      label: 'Mobile',
      name: 'mobileNo',
      type: 'text',
      placeholder: 'Number with Country Code'
    },
    {
      label: 'Currency',
      name: 'currencyId',
      type: 'searchableDropdown',
      placeholder: 'Select Currency',
      options: CurrencyDropdown?.data,
      required: true
    },
    {
      label: 'Location',
      name: 'location',
      type: 'text',
      placeholder: 'Enter Location'
    },
    {
      label: 'Address',
      name: 'address',
      type: 'htmlTextarea',
      placeholder: 'Enter Address'
    },
    {
      label: 'Remarks',
      name: 'remarks',
      type: 'htmlTextarea',
      placeholder: 'Enter Remarks'
    },
    {
      label: 'Status',
      name: 'isActive',
      type: 'status'
    },
    {
      label: 'Branch Type',
      name: 'branchTypeId',
      type: 'searchableDropdown',
      placeholder: 'Select one',
      options: BranchTypeDropdown?.data,
      required: true
    }
  ];

  const {
    handleSubmit,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(ValidationSchema),
    defaultValues: initialValues,
    values: isEmptyObject(editableItem)
      ? initialValues
      : {
          name: editableItem?.name ?? '',
          branchCode: editableItem?.branchCode ?? '',
          address: editableItem?.address ?? '',
          location: editableItem?.location ?? '',
          mobileNo: editableItem?.mobileNo ?? '',
          remarks: editableItem?.remarks ?? '',
          vatRegNo: editableItem?.vatRegNo ?? '',
          tinNo: editableItem?.tinNo ?? '',
          isActive: !!editableItem?.isActive,
          branchTypeId: editableItem?.branchTypeId,
          countryId: editableItem?.countryId ?? '',
          currencyId: editableItem?.currencyId ?? ''
        }
  });

  const onSubmit = (data) => {
    const formData = {
      ...data,
      countryId: data?.countryId,
      currencyId: data?.currencyId,
      branchTypeId: toPositiveIntOrNull(data?.branchTypeId)
    };
    isUpdating
      ? BranchUpdate({ ...formData, id: editableItem?.id })
      : CreateBranch(formData);
  };

  const {
    data: allBranches,
    isLoading,
    refetch
  } = useGET(
    `${API.GetAllBranches}?` + `PageNumber=${page}&PageSize=${size}`,
    {
      ...searchValues
    },
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    modalClose();
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
    handleReset();
  };

  const handleReset = () => {
    reset();
  };

  const { mutate: CreateBranch, isLoading: addInProgress } = usePost(
    API.CreateBranch,
    onSuccess
  );

  const handleAdd = () => {
    setIsAdd(true);
    setIsUpdating(false);
  };

  const { mutate: BranchUpdate, isLoading: updateInProgress } = usePut(
    API.UpdateBranch,
    onSuccess,
    false,
    null,
    true
  );

  const handleUpdate = (item) => {
    const editableObject = Object.keys(initialValues).reduce(
      (acc, k) => ({ ...acc, [k]: item[k] ?? '' }),
      { id: item?.id ?? null }
    );

    setEditableItem(!isEmptyObject(editableObject) ? editableObject : {});
    setIsUpdating(true);
    setIsAdd(false);
  };

  const { mutate: DeleteAccount } = useDelete(API.DeleteBranch, onSuccess);

  const handleDelete = async (item) => {
    let id = item?.id;
    const confirmation = await checkForConfirmation({
      msg: "You won't be able to revert this!",
      isWarning: false
    });

    if (id && confirmation) DeleteAccount(id);
  };

  // Multi-branch gates the whole of CRUD, not just Add - a single-branch
  // company must not be able to edit or delete its one branch either.
  //
  // HIDDEN rather than disabled: on a single-branch company these rows can
  // never become editable, so a permanently greyed-out Action column reads as
  // a permission problem the user could get fixed, and invites them to go
  // asking. CommonTable omits the column header and cells entirely when
  // actionIcons is empty.
  //
  // Permission gating is unchanged and still applies inside this branch: each
  // icon keeps its `componentCode`, so PermissionWrapper hides it for a user
  // without that permission exactly as before.
  const actionIcons = isMultiBranch
    ? [
        {
          icon: <MdModeEditOutline color="white" size={16} />,
          handler: handleUpdate,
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
      ]
    : [];

  const handleExport = () => {
    const fileName = 'Branch List';
    downloadExcel(API.BranchExport, searchValues, fileName);
  };

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={BRANCH_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={BRANCH_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BRANCH_LIST_TXT}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={isAdd}
              handleAdd={handleAdd}
              disabledAdd={!hasAddPermission || !isMultiBranch}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              disabledFilter={!hasViewPermission}
              enableExport={hasDownloadPermission}
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={allBranches?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  isActionSticky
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

            {/* `isMultiBranch` belongs here too: the Add button and the row
                actions are already gated, but this is the last line of defence
                for any other path that flips isAdd/isUpdating. */}
            {(isAdd || isUpdating) &&
              isMultiBranch &&
              (hasAddPermission || hasUpdatePermission) && (
                <CommonModal show={true} size={'xl'}>
                  <CommonFormLayout
                    title={`${isUpdating ? 'Update' : 'Add'} Branch`}
                    closeBtn={modalClose}>
                    <div className="form-validation">
                      <form onSubmit={handleSubmit(onSubmit)}>
                        <Row>
                          {fields?.map((field) => (
                            <Col
                              xs={12}
                              sm={12}
                              md={12}
                              lg={6}
                              key={field?.name}>
                              <div>
                                <CommonInputFields
                                  type={field?.type}
                                  name={field?.name}
                                  label={field?.label}
                                  placeholder={field?.placeholder}
                                  disabled={field?.disabled}
                                  required={field?.required}
                                  control={control}
                                  errors={errors}
                                  maxLength={field?.maxLength}
                                  {...(field?.name === 'branchCode' && {
                                    onKeyPress: allowOnlyIntegerNumber
                                  })}
                                  {...(field?.type === 'searchableDropdown' && {
                                    options:
                                      field?.options?.length > 0
                                        ? field?.options
                                        : [],
                                    isClearable: true
                                  })}
                                  {...(field?.type === 'htmlTextarea' && {
                                    rows: 2,
                                    style: { resize: 'vertical' }
                                  })}
                                />
                              </div>
                            </Col>
                          ))}
                        </Row>

                        <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
                          <Button
                            variant="danger"
                            onClick={handleReset}
                            disabled={addInProgress || updateInProgress}>
                            {isUpdating ? FORM_TEXTS.RESET : FORM_TEXTS.CLEAR}
                          </Button>

                          <Button
                            type="submit"
                            variant="success"
                            disabled={addInProgress || updateInProgress}>
                            {FORM_TEXTS.SUBMIT}
                          </Button>
                        </div>
                      </form>
                    </div>
                  </CommonFormLayout>
                </CommonModal>
              )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default BranchSetup;
