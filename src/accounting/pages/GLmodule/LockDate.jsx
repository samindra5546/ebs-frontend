// --- third-party packages ---
import { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, ProgressBar, Row } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import {
  MdAccessTime,
  MdCancel,
  MdEditCalendar,
  MdLockOutline,
  MdMarkEmailRead,
  MdOutlineEmail,
  MdRestore
} from 'react-icons/md';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import {
  formatDateWithLocalTime12H,
  formatDateWithMonth
} from '@accounting/utilities/acc_dateFormatter';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';
import formatDate from '@accounting/utils/formatDate';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';

// Backend status text is either a GLLockClosedDisplayStatus display name
// ('Locked' / 'Upcoming Lock', shown when the raw GLLockStatus is Closed) or
// a GLLockStatus display name directly ('Date Changed' / 'Mail Sent' /
// 'Mail Approved' / 'Mail Rejected'). 'Closed' is kept as a fallback in case
// the backend ever sends the raw enum name instead of the display name.
const GL_LOCK_STATUS_CONFIG = {
  Locked: { color: 'var(--danger)', Icon: MdLockOutline },
  Closed: { color: 'var(--danger)', Icon: MdLockOutline },
  'Upcoming Lock': { color: 'var(--warning)', Icon: MdAccessTime },
  'Date Changed': { color: 'var(--warning)', Icon: MdEditCalendar },
  'Mail Sent': { color: 'var(--info)', Icon: MdOutlineEmail },
  'Mail Approved': { color: 'var(--success)', Icon: MdMarkEmailRead },
  'Mail Rejected': { color: 'var(--danger)', Icon: MdCancel }
};

const GLLockStatusBadge = ({ value }) => {
  const { color, Icon } = GL_LOCK_STATUS_CONFIG[value] ?? {
    color: 'var(--secondary)',
    Icon: null
  };

  return (
    <span
      style={{
        color,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.3rem',
        fontWeight: 500
      }}>
      {Icon && <Icon size={16} />}
      {value}
    </span>
  );
};

const SelectedAccountInfo = ({ editableItem = {} }) => (
  <div className="mb-3">
    GL: {`${editableItem?.glCode} - ${editableItem?.glName}`}
    <br />
    Current Lock Date: {formatDateWithMonth(`${editableItem?.lockDate}`)}
  </div>
);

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

  const { companyInfo } = useUserContext();
  const isMultiBranch = Boolean(companyInfo?.isMultiBranch);

  const [searchLayout, setSearchLayout] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [searchValues, setSearchValues] = useState({});
  const [editableItem, setEditableItem] = useState({});
  const [selectedId, setSelectedId] = useState(null);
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

  const validateEmailList = (value) => {
    if (!value) return false;
    const emails = value.split(',').map((email) => email.trim());

    if (emails.some((email) => !email)) {
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emails.every((email) => emailRegex.test(email));
  };

  const emailValidationSchema = yup.object({
    to: yup
      .string()
      .required('Required field')
      .test(
        'valid-email-list',
        'Please enter valid comma-separated email addresses',
        validateEmailList
      ),

    cc: yup
      .string()
      .nullable()
      .test(
        'valid-cc-email-list',
        'Please enter valid comma-separated email addresses',
        (value) => {
          if (!value?.trim()) return true; // optional field
          return validateEmailList(value);
        }
      ),

    reason: yup.string().required('Required field')
  });

  // add - update form
  const {
    handleSubmit,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(
      isUpdating ? updateValidationSchema : addValidationSchema
    ),
    defaultValues: isUpdating ? { lockDate: '' } : initialFormValues,
    values: { lockDate: editableItem?.lockDate ?? '' }
  });

  // e-mail form
  const {
    handleSubmit: handleEmailSubmit,
    reset: emailReset,
    control: emailFormControl,
    formState: { errors: emailFormErrors }
  } = useForm({
    resolver: yupResolver(emailValidationSchema),
    defaultValues: {
      monthWiseGlLockId: null,
      to: '',
      cc: '',
      reason: ''
    }
  });

  const {
    handleSubmit: handleFilterSubmit,
    reset: resetFilter,
    control: filterControl,
    setValue: setFilterValue,
    formState: { errors: filterErrors }
  } = useForm({
    defaultValues: {
      fiscalYearId: null,
      periodId: null,
      branchId: null,
      glId: null
    }
  });

  const filterFiscalYearId = useWatch({
    control: filterControl,
    name: 'fiscalYearId'
  });
  const filterPeriodId = useWatch({ control: filterControl, name: 'periodId' });

  const { data: { data: fiscalYears = [] } = {} } = useGET(FiscalYearDropdown);
  const {
    data: { data: filterPeriodDD = [] } = {},
    isLoading: filterLoadingPeriods
  } = useGET(
    `${GetByFinancialYearId}/${filterFiscalYearId}`,
    null,
    !!filterFiscalYearId
  );

  useEffect(() => {
    setFilterValue('periodId', null);
    setFilterValue('branchId', null);
    setFilterValue('glId', null);
  }, [filterFiscalYearId, setFilterValue]);

  const onFilterSubmit = (data) => {
    setSearchValues(
      Object.fromEntries(
        Object.entries({
          fiscalYearId: data?.fiscalYearId,
          periodId: data?.periodId,
          ...(isMultiBranch && { branchId: data?.branchId }),
          glId: data?.glId
        }).filter(
          ([, value]) => value !== null && value !== undefined && value !== ''
        )
      )
    );
  };

  const handleFilterClear = () => {
    resetFilter({
      fiscalYearId: null,
      periodId: null,
      branchId: null,
      glId: null
    });
    setSearchValues({});
    refetch();
  };

  const handleReset = () => {
    reset();
  };

  const onSuccess = (message) => {
    handleReset();
    emailReset();
    handleCloseBtn();
    refetch();
    notifySuccess(message);
  };

  const handleAddBtn = () => {
    handleReset();
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);

    setIsUpdating(false);
    setShowEmailModal(false);
    setEditableItem({});
    setSearchLayout(false);
    setSelectedId(null);
  };

  const isSearching = useIsSearching(searchValues);

  const shouldFetch = hasViewPermission;

  const headings = [
    { label: 'GL Code', className: '', key: 'glCode' },
    { label: 'GL Name', className: '', key: 'glName' },
    {
      label: 'GL Type',
      className: '',
      key: 'glType'
    },
    {
      label: 'For',
      className: '',
      key: 'periodName'
    },
    {
      label: 'Lock Date',
      className: 'text-center',
      key: 'lockDate',
      render: (value) => formatDateWithMonth(value)
    },
    {
      label: 'Status',
      className: 'text-center ',
      key: 'status',
      render: (value) => <GLLockStatusBadge value={value} />
    }
  ];

  const { mutate: emailMutation, isLoading: emailInProgress } = usePut(
    SendEmail,
    onSuccess
  );

  const handleEmailAction = (data) => {
    handleCloseBtn();
    setEditableItem(data);
    setShowEmailModal(true);
  };

  const onEmailFormSubmit = (data) => {
    const payload = {
      ...data,
      monthWiseGlLockId: editableItem?.id
    };

    emailMutation(payload);
  };

  const handleReopenAction = (data) => {
    handleCloseBtn();
    setEditableItem(data);
    setIsUpdating(true);
  };

  const { data: { data: historyData = [] } = {}, isLoading: historyLoading } =
    useGET(`${HistoryById}/${selectedId}`, null, !!selectedId);

  const handleHistoryDisplay = (data) => {
    setSelectedId(data?.id);
    setEditableItem(data);
  };

  const { mutate: approveEmail } = usePut(UpdateMailApproved, onSuccess);

  const handleEmailApprove = async (data) => {
    const confirmation = await checkForConfirmation();

    if (confirmation) approveEmail({ id: data?.id, isApproved: true });
  };

  const actionIcons = [
    {
      icon: <MdOutlineEmail color="white" size={16} />,
      handler: handleEmailAction,
      bgColor: 'btn-warning',
      tooltip: 'Request',
      componentCode: AccountingComponentCode.SendReopenRequestEmail,
      isShow: (data) => !!data?.changeCount > 0
    },
    {
      icon: <MdLockOutline color="white" size={16} />,
      handler: handleReopenAction,
      bgColor: 'btn-danger',
      tooltip: 'Update',
      componentCode: AccountingComponentCode.Update,
      isShow: (data) => parseInt(data?.changeCount) === 0
    },
    {
      icon: <MdRestore color="var(--btn-secondary-text)" size={16} />,
      handler: handleHistoryDisplay,
      bgColor: 'btn-secondary',
      tooltip: 'History',
      componentCode: AccountingComponentCode.ViewChangeHistory,
      isShow: () => true
    },
    {
      icon: <MdMarkEmailRead color="white" size={16} />,
      handler: handleEmailApprove,
      bgColor: 'btn-success',
      tooltip: 'Approve',
      componentCode: AccountingComponentCode.EmailApproval,
      isShow: (data) => data?.status === 'Mail Sent'
    }
  ];

  const selectedYearId = useWatch({ control, name: 'fiscalYearId' });

  const { data: { data: periodDD = [] } = {}, isLoading: loadingPeriods } =
    useGET(`${GetByFinancialYearId}/${selectedYearId}`, null, !!selectedYearId);
  const canShowAdditionalFilters = Boolean(filterPeriodId);
  const { data: { data: branchList = [] } = {}, isLoading: branchLoading } =
    useGET(
      API.DropdownForBranch,
      null,
      canShowAdditionalFilters && isMultiBranch
    );
  const { data: { data: glCodeList = [] } = {}, isLoading: glLoading } = useGET(
    `${API.GlCode}?getAll=true`,
    null,
    canShowAdditionalFilters
  );

  const branchOptions =
    branchList?.map((item) => ({
      name: item?.name,
      id: item?.id
    })) || [];

  const glCodeOptions =
    glCodeList?.map((item) => ({
      name: `${item?.accName} (${item?.accountNo})`,
      id: item?.id
    })) || [];

  const { data, isLoading, refetch } = useGET(
    GetMonthWiseGLLock +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    {
      fiscalYearId: searchValues?.fiscalYearId,
      periodId: searchValues?.periodId,
      ...(isMultiBranch && { branchId: searchValues?.branchId }),
      glId: searchValues?.glId
    },
    shouldFetch
  );

  const fields = [
    {
      label: 'Fiscal Year',
      name: 'fiscalYearId',
      type: 'searchableDropdown',
      options: fiscalYears,
      isRequired: true,
      isClearable: true,
      isSearchable: true
    },
    {
      label: 'Month',
      name: 'periodId',
      type: 'searchableDropdown',
      options: periodDD,
      isRequired: true,
      isClearable: true,
      isLoading: selectedYearId ? loadingPeriods : false,
      isSearchable: true
    },
    {
      label: 'Lock Date',
      name: 'lockDate',
      type: 'datePicker',
      isRequired: true
    }
  ];

  const emailFields = [
    {
      label: 'To',
      name: 'to',
      type: 'text',
      placeholder: 'email1@mail.com, email2@mail.com',
      isRequired: true
    },
    {
      label: 'Cc',
      name: 'cc',
      type: 'text',
      placeholder: 'email1@mail.com, email2@mail.com',
      isRequired: false
    },
    {
      label: 'Reason',
      name: 'reason',
      type: 'htmlTextarea',
      placeholder: 'Specify reason for re-open',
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
          setSearchLayout={(status) => {
            handleReset();
            setSearchLayout(status);
          }}
          searchlayout={searchLayout}
          disabledFilter={!hasViewPermission}
          addbtn={addBtn}
          disabledAdd={!hasAddPermission}
        />

        {/* Add form */}
        {addBtn && hasAddPermission && (
          <div className="p-5">
            <form onSubmit={handleSubmit(onSubmit)}>
              <Row>
                {fields.map((item) => (
                  <Col md={4} sm={12} key={item?.name}>
                    <CommonInputFields
                      label={item?.label}
                      name={item?.name}
                      placeholder={item?.placeholder}
                      required={item?.isRequired}
                      type={item?.type}
                      control={control}
                      errors={errors}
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
            showCloseButton={!updateInProgress}>
            <SelectedAccountInfo editableItem={editableItem} />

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
                  disabled={updateInProgress}>
                  {FORM_TEXTS.RESET}
                </Button>

                <Button
                  type="submit"
                  variant="success"
                  disabled={updateInProgress}>
                  {FORM_TEXTS.UPDATE}
                </Button>
              </div>
            </form>
          </CommonModal>
        )}

        {/* Email form */}
        {hasUpdatePermission && (
          <CommonModal
            size={'lg'}
            show={showEmailModal}
            title="Request Reopen - Mail to Higher Authority"
            onClose={handleCloseBtn}
            showCloseButton={!emailInProgress}>
            <SelectedAccountInfo editableItem={editableItem} />

            {emailInProgress ? (
              <ProgressBar
                striped
                animated
                variant="primary"
                now={100}
                label={`Sending E-mail - In Progress`}
                style={{
                  fontSize: '1rem',
                  padding: '2px',
                  height: '1.75rem'
                }}
              />
            ) : (
              <form onSubmit={handleEmailSubmit(onEmailFormSubmit)}>
                {emailFields.map((item) => (
                  <CommonInputFields
                    key={item?.name}
                    label={item?.label}
                    name={item?.name}
                    placeholder={item?.placeholder}
                    required={item?.isRequired}
                    disabled={item?.disabled}
                    type={item?.type}
                    control={emailFormControl}
                    errors={emailFormErrors}
                    floatingLabel
                    {...(item?.type === 'htmlTextarea' && {
                      rows: 5
                    })}
                  />
                ))}

                <div className="d-flex align-items-center justify-content-center gap-3">
                  <Button
                    variant="danger"
                    onClick={() => emailReset()}
                    disabled={emailInProgress}>
                    {FORM_TEXTS.CLEAR}
                  </Button>

                  <Button
                    type="submit"
                    variant="success"
                    disabled={emailInProgress}>
                    Send Email
                  </Button>
                </div>
              </form>
            )}
          </CommonModal>
        )}

        {/* history modal */}
        {hasViewPermission && (
          <CommonModal
            size={'lg'}
            show={selectedId}
            title={`Change Log - ${editableItem?.glCode} - ${editableItem?.glName}`}
            onClose={handleCloseBtn}
            showCloseButton>
            <CommonTable
              headings={[
                {
                  label: 'User',
                  className: '',
                  key: 'actionBy'
                },
                {
                  label: 'Action',
                  className: '',
                  key: 'action',
                  style: {
                    maxWidth: '100px',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word',
                    whiteSpace: 'normal'
                  }
                },
                {
                  label: 'Action Time',
                  className: 'text-center',
                  key: 'lockDate',
                  render: (value) => formatDateWithLocalTime12H(value),
                  style: {
                    maxWidth: '100px',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word',
                    whiteSpace: 'normal'
                  }
                },
                {
                  label: 'Details',
                  className: '',
                  key: 'actionDetails',
                  style: {
                    maxWidth: '200px',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word',
                    whiteSpace: 'normal'
                  }
                }
              ]}
              data={historyData ?? []}
              isLoading={historyLoading}
              page={0}
              size={0}
            />
          </CommonModal>
        )}

        {/* Filter Fields */}
        {searchLayout && hasViewPermission && (
          <div className="card-body">
            <div className="form-validation">
              <form onSubmit={handleFilterSubmit(onFilterSubmit)}>
                <Row>
                  <Col md={4} sm={12}>
                    <CommonInputFields
                      label="Fiscal Year"
                      name="fiscalYearId"
                      type="searchableDropdown"
                      control={filterControl}
                      errors={filterErrors}
                      options={fiscalYears}
                      isClearable
                      required
                      floatingLabel
                    />
                  </Col>

                  {!!filterFiscalYearId && (
                    <Col md={4} sm={12}>
                      <CommonInputFields
                        label="Month"
                        name="periodId"
                        type="searchableDropdown"
                        control={filterControl}
                        errors={filterErrors}
                        options={filterPeriodDD}
                        isLoading={filterLoadingPeriods}
                        isClearable
                        required
                        floatingLabel
                      />
                    </Col>
                  )}

                  {canShowAdditionalFilters && (
                    <>
                      {isMultiBranch && (
                        <Col md={4} sm={12}>
                          <CommonInputFields
                            label="Branch"
                            name="branchId"
                            type="searchableDropdown"
                            control={filterControl}
                            errors={filterErrors}
                            options={branchOptions}
                            isLoading={branchLoading}
                            isClearable
                            floatingLabel
                          />
                        </Col>
                      )}

                      <Col md={4} sm={12}>
                        <CommonInputFields
                          label="GL Code"
                          name="glId"
                          type="searchableDropdown"
                          control={filterControl}
                          errors={filterErrors}
                          options={glCodeOptions}
                          isLoading={glLoading}
                          isClearable
                          floatingLabel
                        />
                      </Col>
                    </>
                  )}
                </Row>

                <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                  <Button variant="danger" onClick={handleFilterClear}>
                    {FORM_TEXTS.CLEAR}
                  </Button>

                  <Button
                    type="submit"
                    variant="success"
                    disabled={!filterFiscalYearId || !filterPeriodId}>
                    Search
                  </Button>
                </div>
              </form>
            </div>
          </div>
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
              checkPermission={true}
              hasScrollAnimation={false}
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
