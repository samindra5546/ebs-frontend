import React, { Fragment, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';

import { AccountingComponentCode } from '../../../../constants/PermissionComponentCode';
import UnauthorizedError from '../../../../common/pages/Error/UnauthorizedError';

import {
  checkForConfirmation,
  toPositiveIntOrNull
} from '../../../utils/other-text';
import {
  allowOnlyIntegerNumber,
  isEmptyObject
} from '../../../utils/commonFunc';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { FORM_TEXTS } from '../../../utils/formText';
import { notifySuccess } from '../../../utils/customToast';

import { API } from '../../../api/endpoints';

import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import useExcelDownload from '../../../hooks/use-download-excel';
import useDelete from '../../../hooks/use-delete';
import useAccessPermission from '../../../hooks/useAccessPermission';

import CommonFormLayout from '../../../components/common/CommonFormLayout';
import CommonInputFields from '../../../components/common/CommonInputFields';
import CommonModal from '../../../components/common/CommonModal';
import CommonCardHeader from '../../../components/common/CommonCardHeader';
import CommonFilterFields from '../../../components/common/CommonFilterFields';
import CommonTable from '../../../components/common/CommonTable';
import CommonTooltip from '../../../components/common/CommonTooltip';
import AccPageTitle from '../../../components/common/AccPageTitle';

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

const AirportSetup = () => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const [isAdd, setIsAdd] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});

  //dropdown options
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
          countryId: editableItem?.countryId ?? '',
          currencyId: editableItem?.currencyId ?? '',
          location: editableItem?.location ?? '',
          mobileNo: editableItem?.mobileNo ?? '',
          remarks: editableItem?.remarks ?? '',
          vatRegNo: editableItem?.vatRegNo ?? '',
          tinNo: editableItem?.tinNo ?? '',
          isActive: !!editableItem?.isActive,
          branchTypeId: editableItem?.branchTypeId
        }
  });

  const onSubmit = (data) => {
    const formData = {
      ...data,
      countryId: toPositiveIntOrNull(data?.countryId),
      currencyId: toPositiveIntOrNull(data?.currencyId),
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

  //add
  const { mutate: CreateBranch, isLoading: addInProgress } = usePost(
    API.CreateBranch,
    onSuccess
  );

  const handleAdd = () => {
    setIsAdd(true);
    setIsUpdating(false);
  };

  //update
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

  // delete
  const { mutate: DeleteAccount } = useDelete(API.DeleteBranch, onSuccess);

  const handleDelete = async (item) => {
    let id = item?.id;
    const confirmation = await checkForConfirmation({
      msg: "You won't be able to revert this!",
      isWarning: false
    });

    if (id && confirmation) DeleteAccount(id);
  };

  //actions
  const actionIcons = [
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
  ];

  //export excel
  const branchExport = API.BranchExport;
  const handleExport = () => {
    const fileName = 'Branch List';
    downloadExcel(branchExport, searchValues, fileName);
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
              disabledAdd={!hasAddPermission}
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

            {(isAdd || isUpdating) &&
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

export default AirportSetup;

