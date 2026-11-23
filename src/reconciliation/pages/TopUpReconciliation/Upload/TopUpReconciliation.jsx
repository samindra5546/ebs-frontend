// --- third-party packages ---
import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import { noteStyle } from '@reconciliation/Utils/cancelBlocked';

// --- other modules ---
import MultiVoucherAttachment from '@accounting/components/GLmodule/Helpers365/MultiVoucherAttachment';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields, {
  Label
} from '@accounting/components/common/CommonInputFields';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import TopUpRunWorkspace from '../components/TopUpRunWorkspace';
import useTopUpLookup from '../hooks/use-top-up-lookup.hook';
import {
  DROPZONE_STYLE,
  EXCEL_FILE_TYPE_LABEL,
  EXCEL_FILE_TYPES
} from '../utils/topUpFormat';
import { LIST_PATH, failureDetailsOf } from '../utils/topUpRun';
import TopUpUploadSummaryCard from './TopUpUploadSummaryCard';
import styles from './TopUpUpload.module.css';

const NEW_STATEMENT = {
  bankAccountId: '',
  dateFrom: null,
  dateTo: null,
  file: []
};
const INITIAL_VALUES = {
  topUpDateFrom: null,
  topUpDateTo: null,
  topUpFile: [],
  statements: [NEW_STATEMENT]
};

const isDayRangeValid = (from, to) =>
  !(from && to) || formatDate(from) <= formatDate(to);

const PANEL_STYLE = {
  border: '1px solid var(--border-color)',
  backgroundColor: 'var(--card-bg)'
};

const STATEMENT_COLS = {
  sl: 'col-auto',
  account: 'col-12 col-lg-3',
  period: 'col-12 col-lg-4',
  file: 'col-10 col-lg',
  actions: 'col-2 col-lg-auto'
};

const ROW_ICON_SIZE = '1.75rem';
const ROW_ICON_SLOT_STYLE = { width: ROW_ICON_SIZE, display: 'inline-block' };

const RowIconButton = ({
  icon: Icon,
  color,
  enabled,
  title,
  testId,
  onClick
}) => (
  <Button
    type="button"
    className="p-0"
    variant="none"
    title={title}
    aria-label={title}
    aria-disabled={!enabled}
    data-testid={testId}
    style={{ cursor: enabled ? 'pointer' : 'not-allowed' }}
    onClick={() => enabled && onClick()}>
    <Icon
      style={{
        width: ROW_ICON_SIZE,
        height: ROW_ICON_SIZE,
        color: enabled ? color : 'gray'
      }}
    />
  </Button>
);

const STEP_NUMBER_STYLE = {
  width: '1.5rem',
  height: '1.5rem',
  backgroundColor: 'var(--primary)',
  color: 'var(--on-primary)'
};

const StepTitle = ({ number, title, note }) => (
  <div className="d-flex align-items-center gap-2 mb-3">
    <span
      className="rounded-circle d-inline-flex align-items-center justify-content-center fs-12 fw-bold"
      style={STEP_NUMBER_STYLE}>
      {number}
    </span>
    <h5 className="mb-0">{title}</h5>
    {note && <span className="text-muted fs-12">{note}</span>}
  </div>
);

const toBankAccountOption = (item) => ({
  id: item?.id,
  name:
    item?.code && !String(item?.name ?? '').includes(item.code)
      ? `${item?.name} (${item.code})`
      : item?.name
});

const uploadSchema = yup.object().shape({
  topUpFile: yup
    .array()
    .min(1, 'Top-up list file is required')
    .required('Top-up list file is required'),
  topUpDateFrom: yup.mixed().required('From Date is required'),
  topUpDateTo: yup
    .mixed()
    .required('To Date is required')
    .test(
      'topUpRange',
      '"From Date" is later than "To Date"',
      function check(value) {
        return isDayRangeValid(this.parent.topUpDateFrom, value);
      }
    ),
  statements: yup
    .array()
    .of(
      yup
        .object()
        .shape({
          bankAccountId: yup
            .string()
            .trim()
            .required('Bank / MFS account is required'),
          dateFrom: yup.mixed().required('From Date is required'),
          dateTo: yup.mixed().required('To Date is required'),
          file: yup
            .array()
            .min(1, 'Statement file is required')
            .required('Statement file is required')
        })
        .test('dateRange', '"From Date" is later than "To Date"', (values) =>
          isDayRangeValid(values?.dateFrom, values?.dateTo)
        )
    )
    .min(1, 'Add at least one statement')
    .test(
      'distinctAccounts',
      'The same bank / MFS account is used twice',
      (rows) => {
        const ids = (rows ?? [])
          .map((row) => row?.bankAccountId)
          .filter(Boolean);
        return new Set(ids).size === ids.length;
      }
    )
});

const fileFailuresOf = (body) => {
  const files = Array.isArray(body?.data?.files) ? body.data.files : [];
  return new Map(
    files
      .map((file) => [
        file?.fileName,
        (Array.isArray(file?.failures) ? file.failures : [])
          .filter(Boolean)
          .map(String)
      ])
      .filter(([, failures]) => failures.length)
  );
};

const FileFailures = ({ failures }) =>
  failures?.length ? (
    <ul className="text-danger fs-12 mb-0 mt-1 ps-3">
      {failures.map((text, index) => (
        <li key={index}>{text}</li>
      ))}
    </ul>
  ) : null;

const TopUpReconciliation = () => {
  const navigate = useNavigate();
  const { hasAddPermission } = useAccessPermission();
  const { TITLE_TEXT, PAGE_TITLE, UPLOAD } =
    BREADCRUMB_TEXT.topUpReconciliation;

  const { options: bankAccountOptions, loading: bankAccountsLoading } =
    useTopUpLookup(
      API.TOPUP_LOOKUP_BANK_ACCOUNTS,
      hasAddPermission,
      toBankAccountOption
    );

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(uploadSchema),
    defaultValues: INITIAL_VALUES
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'statements'
  });
  const statements = watch('statements');

  const [failure, setFailure] = useState(null);
  const [fileFailures, setFileFailures] = useState(() => new Map());
  const [summary, setSummary] = useState(null);
  const runId = summary?.runId ?? null;

  const { data: runResponse, isFetching: loadingRun } = useGET(
    `${API.TOPUP_RUN_GET}/${runId}`,
    null,
    Boolean(runId)
  );
  const run = runResponse?.data
    ? { ...runResponse.data, id: runResponse.data.id ?? runId }
    : null;

  const clearResult = () => {
    setFailure(null);
    setFileFailures(new Map());
    setSummary(null);
  };

  const resetForm = () => {
    reset(INITIAL_VALUES);
    clearResult();
  };

  const { mutate: upload, isLoading: uploading } = usePost(
    API.TOPUP_UPLOAD,
    (message, data) => {
      notifySuccess(message || 'Files uploaded');
      reset(INITIAL_VALUES);
      setSummary(data ?? null);
    },
    (error) => {
      const body = error?.response?.data;
      setFailure(
        failureDetailsOf({
          ...body,
          data: { failures: body?.data?.failures ?? [] }
        })
      );
      setFileFailures(fileFailuresOf(body));
    },
    true
  );

  useLoadingSwal(uploading, 'Uploading Top-up List and Statements');

  const onSubmit = (values) => {
    clearResult();
    const body = new FormData();
    body.append('topUpDateFrom', formatDate(values.topUpDateFrom));
    body.append('topUpDateTo', formatDate(values.topUpDateTo));
    body.append('topUpFile', values.topUpFile[0].file);
    values.statements.forEach((statement) => {
      body.append('statementFiles', statement.file[0].file);
      body.append('bankAccountIds', statement.bankAccountId);
      body.append('dateFroms', formatDate(statement.dateFrom));
      body.append('dateTos', formatDate(statement.dateTo));
    });
    upload(body);
  };

  const fileNameOf = (files) => files?.[0]?.file?.name ?? files?.[0]?.name;

  if (!hasAddPermission)
    return (
      <>
        <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={PAGE_TITLE} />
        <UnauthorizedError />
      </>
    );

  return (
    <>
      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={PAGE_TITLE} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header border-bottom">
              <h4 className="card-title mb-0">{UPLOAD}</h4>
            </div>
            <div className="card-body">
              {!summary && (
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="row g-3">
                    <div className="col-12 col-xl-4">
                      <div className="h-100 rounded p-3" style={PANEL_STYLE}>
                        <StepTitle number={1} title="Approved Top-up" />
                        <Label
                          label="Top-up Approval Date Range"
                          required={true}
                        />
                        <div className="d-flex align-items-start gap-2 mb-3">
                          <div className="flex-grow-1">
                            <CommonInputFields
                              name="topUpDateFrom"
                              type="datePicker"
                              canEdit
                              max={new Date()}
                              noBottomMargin
                              errors={errors}
                              control={control}
                            />
                          </div>
                          <span className="text-muted pt-2">to</span>
                          <div className="flex-grow-1">
                            <CommonInputFields
                              name="topUpDateTo"
                              type="datePicker"
                              canEdit
                              min={watch('topUpDateFrom') ?? undefined}
                              max={new Date()}
                              noBottomMargin
                              errors={errors}
                              control={control}
                            />
                          </div>
                        </div>
                        <Label label="Approved Top-up List" required={true} />
                        <MultiVoucherAttachment
                          control={control}
                          name="topUpFile"
                          fileType={EXCEL_FILE_TYPES}
                          isMultipleFileUploadAllowed={false}
                          maxFiles={1}
                          fileTypeLabel={EXCEL_FILE_TYPE_LABEL}
                          customStyle={DROPZONE_STYLE}
                        />
                        {errors?.topUpFile?.message && (
                          <small className="text-danger">
                            {errors.topUpFile.message}
                          </small>
                        )}
                        <FileFailures
                          failures={fileFailures.get(
                            fileNameOf(watch('topUpFile'))
                          )}
                        />
                      </div>
                    </div>

                    <div className="col-12 col-xl-8">
                      <div className="h-100 rounded p-3" style={PANEL_STYLE}>
                        <StepTitle
                          number={2}
                          title="All Statements"
                          note="Bank & MFS · one row per statement"
                        />
                        <div className="d-none d-lg-flex row g-2 mb-1">
                          <div className={STATEMENT_COLS.sl}>
                            <Label label="SL" />
                          </div>
                          <div className={STATEMENT_COLS.account}>
                            <Label label="Bank / MFS" required={true} />
                          </div>
                          <div className={STATEMENT_COLS.period}>
                            <Label
                              label="Statement Date Range"
                              required={true}
                            />
                          </div>
                          <div className={STATEMENT_COLS.file}>
                            <Label label="Statement File" required={true} />
                          </div>
                        </div>

                        {fields.map((field, index) => {
                          const rowErrors = errors?.statements?.[index];
                          return (
                            <div
                              key={field.id}
                              className="mb-1"
                              data-testid={`topup-upload-statement-${index}`}>
                              <div className="row g-2 align-items-start flex-lg-nowrap">
                                <div
                                  className={`${STATEMENT_COLS.sl} pt-lg-2 fw-semibold`}>
                                  {index + 1}
                                </div>
                                <div className={STATEMENT_COLS.account}>
                                  <CommonInputFields
                                    name={`statements.${index}.bankAccountId`}
                                    type="searchableDropdown"
                                    placeholder="Select bank / MFS"
                                    options={bankAccountOptions}
                                    labelKey="name"
                                    valueKey="id"
                                    isLoading={bankAccountsLoading}
                                    isClearable={true}
                                    optionMaxWidth="400px"
                                    nestedData
                                    noBottomMargin
                                    errors={errors}
                                    control={control}
                                  />
                                </div>
                                <div className={STATEMENT_COLS.period}>
                                  <div className="d-flex align-items-start gap-2">
                                    <div className="flex-grow-1">
                                      <CommonInputFields
                                        name={`statements.${index}.dateFrom`}
                                        type="datePicker"
                                        canEdit
                                        max={new Date()}
                                        nestedData
                                        noBottomMargin
                                        errors={errors}
                                        control={control}
                                      />
                                    </div>
                                    <span className="text-muted pt-2">to</span>
                                    <div className="flex-grow-1">
                                      <CommonInputFields
                                        name={`statements.${index}.dateTo`}
                                        type="datePicker"
                                        canEdit
                                        min={
                                          statements?.[index]?.dateFrom ??
                                          undefined
                                        }
                                        max={new Date()}
                                        nestedData
                                        noBottomMargin
                                        errors={errors}
                                        control={control}
                                      />
                                    </div>
                                  </div>
                                </div>
                                <div
                                  className={`${STATEMENT_COLS.file} ${styles.compactUploader}`}>
                                  <MultiVoucherAttachment
                                    control={control}
                                    name={`statements.${index}.file`}
                                    fileType={EXCEL_FILE_TYPES}
                                    isMultipleFileUploadAllowed={false}
                                    maxFiles={1}
                                    fileTypeLabel={EXCEL_FILE_TYPE_LABEL}
                                  />
                                  {rowErrors?.file?.message && (
                                    <small className="text-danger">
                                      {rowErrors.file.message}
                                    </small>
                                  )}
                                </div>
                                <div
                                  className={`${STATEMENT_COLS.actions} d-flex align-items-center flex-shrink-0 gap-1`}>
                                  <RowIconButton
                                    icon={MdRemoveCircle}
                                    color="red"
                                    enabled={fields.length > 1}
                                    title={
                                      fields.length > 1
                                        ? 'Remove this statement'
                                        : 'Keep at least one statement'
                                    }
                                    testId="topup-upload-remove-statement"
                                    onClick={() => remove(index)}
                                  />
                                  {index === fields.length - 1 ? (
                                    <RowIconButton
                                      icon={MdAddCircle}
                                      color="green"
                                      enabled={true}
                                      title="Add a statement"
                                      testId="topup-upload-add-statement"
                                      onClick={() =>
                                        append({ ...NEW_STATEMENT })
                                      }
                                    />
                                  ) : (
                                    <span
                                      aria-hidden="true"
                                      style={ROW_ICON_SLOT_STYLE}
                                    />
                                  )}
                                </div>
                              </div>
                              {rowErrors?.message && (
                                <p className="text-danger fs-12 m-0 mt-1">
                                  {rowErrors.message}
                                </p>
                              )}
                              <FileFailures
                                failures={fileFailures.get(
                                  fileNameOf(statements?.[index]?.file)
                                )}
                              />
                            </div>
                          );
                        })}
                        {errors?.statements?.message && (
                          <p className="text-danger fs-12 m-0">
                            {errors.statements.message}
                          </p>
                        )}
                        {errors?.statements?.root?.message && (
                          <p className="text-danger fs-12 m-0">
                            {errors.statements.root.message}
                          </p>
                        )}
                        <div className="text-muted fs-12 mt-2">
                          Only {EXCEL_FILE_TYPE_LABEL} - drop a file on a row or
                          click Upload.
                        </div>
                      </div>
                    </div>
                  </div>

                  <ResolveFailureAlert
                    failure={failure}
                    fallback="Nothing was uploaded."
                  />

                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-3">
                    <div
                      className="rounded py-1 px-2 fs-12"
                      style={noteStyle('info')}>
                      Uploading starts a reconciliation. Vouchers are posted
                      only when you click Process on it.
                    </div>
                    <div className="d-flex gap-3 ms-auto">
                      <Button
                        type="button"
                        variant="danger"
                        disabled={uploading}
                        onClick={resetForm}>
                        Clear
                      </Button>
                      <Button
                        type="submit"
                        data-testid="topup-upload-submit"
                        variant="primary"
                        disabled={uploading}>
                        {uploading ? 'Uploading...' : 'Upload'}
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              {summary && (
                <div className="d-flex flex-wrap justify-content-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline-primary"
                    onClick={() => navigate(LIST_PATH)}>
                    Open Reconciliation List
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline-secondary"
                    onClick={resetForm}>
                    Upload Another
                  </Button>
                </div>
              )}

              <TopUpUploadSummaryCard summary={summary} />

              {runId && loadingRun && !run && (
                <div className="mt-4">
                  <Loading />
                </div>
              )}
              {run && (
                <div className="mt-4">
                  <TopUpRunWorkspace run={run} onCancelled={resetForm} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TopUpReconciliation;
