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
import { isEmptyObject } from '../../../utils/commonFunc';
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
    airportName: yup
      .string()
      .trim()
      .max(100, 'Maximum 100 characters allowed')
      .required('Name is mandatory'),
    city: yup
      .string()
      .trim()
      .max(100, 'Maximum 100 characters allowed')
      .required('City is mandatory'),
    airportCode: yup
      .string()
      .trim()
      .max(10, 'Maximum 10 characters allowed')
      .required('Code is mandatory'),
    countryId: yup.string().trim().required('Select a country'),
    branchId: yup.string().trim().required('Select a Branch')
  })
  .required();

const { AIRPORT_TXT, AIRPORT_LIST_TXT, CONFIG_TITLE_TXT } =
  BREADCRUMB_TEXT.config;

const AirportSetup = () => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const [isAdd, setIsAdd] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});

  const {
    Country_DD,
    DropdownForBranch,
    GetAllAirport,
    CreateAirport,
    UpdateAirport,
    DeleteAirport,
    ExportExcelAirport
  } = API;

  //dropdown options
  const { data: CountryDropdown } = useGET(Country_DD);
  const { data: BranchTypeDropdown } = useGET(DropdownForBranch);

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const {
    hasViewPermission,
    hasDownloadPermission,
    hasAddPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Name', key: 'airportName' },
    { label: 'Code', key: 'airportCode' },
    { label: 'Country', key: 'countryName' },
    { label: 'City', key: 'city' },
    { label: 'Branch', key: 'branchName' },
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

  const fields = [
    {
      label: 'Code',
      name: 'airportCode',
      isRequired: true,
      type: 'text',
      placeholder: 'Enter Airport code'
    },
    {
      label: 'Airport Name',
      name: 'airportName',
      isRequired: true,
      type: 'text',
      placeholder: 'Enter name'
    },
    {
      label: 'City Name',
      name: 'city',
      isRequired: true,
      type: 'text',
      placeholder: 'Enter city'
    },
    {
      label: 'Branch',
      name: 'branchId',
      isRequired: true,
      type: 'searchableDropdown',
      placeholder: 'Select Branch',
      options: BranchTypeDropdown?.data,
      isSearchable: true
    },
    {
      label: 'Country',
      name: 'countryId',
      isRequired: true,
      type: 'searchableDropdown',
      placeholder: 'Select Country',
      options: CountryDropdown?.data,
      isSearchable: true
    },
    {
      label: 'Status',
      name: 'isActive',
      type: 'status'
    }
  ];

  const initialValues = {
    airportName: '',
    airportCode: '',
    isActive: true,
    city: '',
    countryId: null,
    branchId: null
  };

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
          airportName: editableItem?.airportName ?? '',
          airportCode: editableItem?.airportCode ?? '',
          city: editableItem?.city ?? '',
          isActive: !!editableItem?.isActive,
          countryId: editableItem?.countryId,
          branchId: editableItem?.branchId
        }
  });

  const onSubmit = (data) => {
    const formData = {
      ...data,
      countryId: toPositiveIntOrNull(data?.countryId),
      branchId: toPositiveIntOrNull(data?.branchId)
    };
    isUpdating
      ? airportUpdate({ ...formData, id: editableItem?.id })
      : mutateAirport(formData);
  };

  const {
    data: allBranches,
    isLoading,
    refetch
  } = useGET(
    `${GetAllAirport}?` + `PageNumber=${page}&PageSize=${size}`,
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
  const { mutate: mutateAirport, isLoading: addInProgress } = usePost(
    CreateAirport,
    onSuccess
  );

  const handleAdd = () => {
    setIsAdd(true);
    setIsUpdating(false);
  };

  //update
  const { mutate: airportUpdate, isLoading: updateInProgress } = usePut(
    UpdateAirport,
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
  const { mutate: airportDelete } = useDelete(DeleteAirport, onSuccess);

  const handleDelete = async (item) => {
    let id = item?.id;
    const confirmation = await checkForConfirmation({
      msg: "You won't be able to revert this!",
      isWarning: false
    });

    if (id && confirmation) airportDelete(id);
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
  const handleExport = () => {
    const fileName = 'Airport List';
    downloadExcel(ExportExcelAirport, searchValues, fileName);
  };

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={AIRPORT_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={AIRPORT_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={AIRPORT_LIST_TXT}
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
                fields={fields}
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
                    title={`${isUpdating ? 'Update' : 'Add'} Airport`}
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
                                  required={field?.isRequired}
                                  control={control}
                                  errors={errors}
                                  maxLength={field?.maxLength}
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

