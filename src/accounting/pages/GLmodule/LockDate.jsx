import React, { useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { API } from '../../api/endpoints';
import useAccessPermission from '../../hooks/useAccessPermission';
import { useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import CommonTable from '../../components/common/CommonTable';
import {
  MdLockOutline,
  MdMarkEmailRead,
  MdOutlineEmail,
  MdRestore
} from 'react-icons/md';
import CommonInputFields from '../../components/common/CommonInputFields';
import { Button, Col, Row } from 'react-bootstrap';
import { FORM_TEXTS } from '../../utils/formText';
import formatDate from '../../utils/formatDate';
import usePost from '../../hooks/use-post.hook';
import { notifySuccess } from '../../utils/customToast';
import CommonModal from '../../components/common/CommonModal';
import usePut from '../../hooks/use-put.hook';

const LockDate = () => {
  const { CONFIG_TITLE_TXT, LOCK_DATE } = BREADCRUMB_TEXT.glModule;

  const {
    GetMonthWiseGLLock,
    AddMonthWiseGLLock,
    UpdateMonthWiseGLLock,
    SendEmail,
    HistoryById,
    UpdateMailApproved,
    FiscalYearDropdown,
    GetByFinancialYearId
  } = API;

  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const [searchLayout, setSearchLayout] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [editableItem, setEditableItem] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const initialFormValues = {
    fiscalYearId: null,
    periodId: null,
    lockDate: null
  };

  const addValidationSchema = yup
    .object()
    .shape({
      fiscalYearId: yup.string().required('Required field'),
      periodId: yup.string().required('Required field'),
      lockDate: yup.string().required('Required field')
    })
    .required();

  const updateValidationSchema = yup
    .object({
      lockDate: yup.string().required('Required field')
    })
    .required();

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(
      isUpdating ? updateValidationSchema : addValidationSchema
    ),
    defaultValues: isUpdating ? { lockDate: '' } : initialFormValues,
    values: { lockDate: editableItem?.lockDate ?? '' }
  });

  const handleReset = () => {
    reset();
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    handleReset();
    // updateFormReset();
    refetch();
    handleCloseBtn();
  };

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setShowModal(false);
    setIsUpdating(false);
    setEditableItem({});
  };

  const isSearching = useIsSearching(searchValues);
  const { data, isLoading, isError, error, refetch } = useGET(
    GetMonthWiseGLLock +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const headings = [
    { label: 'GL Code', className: '', key: 'glCode' },
    { label: 'GL Name', className: '', key: 'glName' },
    {
      label: 'GL Type',
      className: '',
      key: 'glType'
    },
    { label: 'Lock Date', className: 'text-center', key: 'lockDate' },
    {
      label: 'Status',
      className: 'text-center ',
      key: 'status',
      render: (value) =>
        value === 'Closed' ? <span>🟢 {value}</span> : <span>🔴 {value}</span>
    }
  ];

  const handleEmailAction = (data) => {
    console.log(data);
  };

  const handleReopenAction = (data) => {
    handleCloseBtn();
    setEditableItem(data);
    setIsUpdating(true);
  };

  const handleHistoryDisplay = (data) => {
    console.log(data);
  };

  const handleEmailRead = (data) => {
    console.log(data);
  };

  const actionIcons = [
    {
      icon: <MdOutlineEmail color="white" size={16} />,
      handler: handleEmailAction,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdLockOutline color="white" size={16} />,
      handler: handleReopenAction,
      bgColor: 'btn-danger',
      tooltip: 'Re-open',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdRestore color="white" size={16} />,
      handler: handleHistoryDisplay,
      bgColor: 'btn-secondary',
      tooltip: 'History',
      componentCode: AccountingComponentCode.View
    },
    {
      icon: <MdMarkEmailRead color="white" size={16} />,
      handler: handleEmailRead,
      bgColor: 'btn-success',
      tooltip: 'Sent',
      componentCode: AccountingComponentCode.View
    }
  ];

  const selectedYearId = useWatch({ control, name: 'fiscalYearId' });

  const { data: { data: fiscalYears = [] } = {} } = useGET(FiscalYearDropdown);
  const { data: { data: periodDD = [] } = {}, isLoading: loadingPeriods } =
    useGET(`${GetByFinancialYearId}/${selectedYearId}`, null, !!selectedYearId);

  const fields = [
    {
      label: 'Fiscal Year',
      name: 'fiscalYearId',
      type: 'searchableDropdown',
      options: fiscalYears,
      isRequired: true,
      isClearable: true
    },
    {
      label: 'Month',
      name: 'periodId',
      type: 'searchableDropdown',
      options: periodDD,
      isRequired: true,
      isClearable: true,
      isLoading: selectedYearId ? loadingPeriods : false
    },
    {
      label: 'Lock Date',
      name: 'lockDate',
      type: 'datePicker',
      isRequired: true
    }
  ];

  const { mutate: addLockDate, isLoading: addInProgress } = usePost(
    AddMonthWiseGLLock,
    onSuccess
  );

  const { mutate: updateLockDate, isLoading: updateInProgress } = usePut(
    UpdateMonthWiseGLLock,
    onSuccess
  );

  const onSubmit = (data) => {
    const payload = { ...data, lockDate: formatDate(data?.lockDate) };

    if (isUpdating) {
      updateLockDate({ ...payload, id: editableItem?.id });
    } else addLockDate(payload);
  };

  return (
    <>
      <AccPageTitle activeMenu={LOCK_DATE} motherMenu={CONFIG_TITLE_TXT} />

      <div className="card">
        <CommonCardHeader
          title={'Lock Date Setup'}
          handleAdd={handleAddBtn}
          handleClose={handleCloseBtn}
          setSearchLayout={setSearchLayout}
          searchlayout={searchLayout}
          disabledFilter={false}
          addbtn={addBtn}
          disabledAdd={!hasAddPermission}
          //   handleExport={handleExport}
          //   enableExport={hasDownloadPermission}
          //   excelIsLoading={excelLoading}
        />

        {/* Add form */}
        {addBtn && hasAddPermission && (
          <div className="p-5">
            <form onSubmit={handleSubmit(onSubmit)}>
              <Row>
                {fields.map((item) => (
                  <Col md={4} sm={6} key={item?.name}>
                    <CommonInputFields
                      label={item?.label}
                      name={item?.name}
                      placeholder={item?.placeholder}
                      required={item?.isRequired}
                      type={item?.type}
                      control={control}
                      errors={errors}
                      // disabled={item?.disabled}
                      floatingLabel
                      {...(item?.type === 'searchableDropdown' && {
                        isLoading: item?.isLoading,
                        options: item?.options,
                        isClearable: true
                        // onChangeHandler: getSelectedValue,
                        // optionMaxWidth: '500px',
                      })}
                    />
                  </Col>
                ))}

                <div className="d-flex align-items-center justify-content-center gap-3">
                  <Button
                    variant="danger"
                    onClick={handleReset}
                    disabled={addInProgress}>
                    {FORM_TEXTS.CLEAR}
                  </Button>

                  <Button
                    type="submit"
                    variant="success"
                    disabled={addInProgress}>
                    {FORM_TEXTS.SUBMIT}
                  </Button>
                </div>
              </Row>
            </form>
          </div>
        )}

        {/* Update form */}
        {hasUpdatePermission && (
          <CommonModal
            show={isUpdating}
            title="Reopen GL — Change Lock Date"
            onClose={handleCloseBtn}
            showCloseButton>
            <div>
              GL: {`${editableItem?.glCode} - ${editableItem?.glName}`}
              <br />
              Current Lock Date: {`${editableItem?.lockDate}`}
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
              {[fields[2]].map((item) => (
                <CommonInputFields
                  key={item?.name}
                  label={item?.label}
                  name={item?.name}
                  placeholder={item?.placeholder}
                  required={item?.isRequired}
                  disabled={item?.disabled}
                  type={item?.type}
                  control={control}
                  errors={errors}
                  floatingLabel
                />
              ))}

              <div className="d-flex align-items-center justify-content-center gap-3">
                <small>
                  Lock date can only be changed once via reopen. After this, you
                  must request via mail.
                </small>

                <Button
                  variant="danger"
                  onClick={handleReset}
                  //   disabled={updateInProgress}
                >
                  {FORM_TEXTS.RESET}
                </Button>

                <Button
                  type="submit"
                  variant="success"
                  //   disabled={updateInProgress}
                >
                  {FORM_TEXTS.UPDATE}
                </Button>
              </div>
            </form>
          </CommonModal>
        )}

        {/* Display table */}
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
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </>
  );
};

export default LockDate;
