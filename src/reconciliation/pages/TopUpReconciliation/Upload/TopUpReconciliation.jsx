// --- third-party packages ---
import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { MdAddCircleOutline, MdDelete } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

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

const NEW_STATEMENT = {
  bankAccountId: '',
  dateFrom: null,
  dateTo: null,
  file: []
};
const INITIAL_VALUES = {
  topUpFile: [],
  statements: [NEW_STATEMENT],
  remarks: ''
};

const STATEMENT_ROW_STYLE = {
  border: '1px solid var(--border-color)',
  backgroundColor: 'var(--card-bg)'
};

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
  remarks: yup
    .string()
    .trim()
    .max(500, 'Remarks must be at most 500 characters'),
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
        .test(
          'dateRange',
          '"From Date" is later than "To Date"',
          (values) =>
            !(values?.dateFrom && values?.dateTo) ||
            formatDate(values.dateFrom) <= formatDate(values.dateTo)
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
    body.append('topUpFile', values.topUpFile[0].file);
    values.statements.forEach((statement) => {
      body.append('statementFiles', statement.file[0].file);
      body.append('bankAccountIds', statement.bankAccountId);
      body.append('dateFroms', formatDate(statement.dateFrom));
      body.append('dateTos', formatDate(statement.dateTo));
    });
    if (values.remarks?.trim()) body.append('remarks', values.remarks.trim());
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
                  <div className="row g-2">
                    <div className="col-12 col-md-6">
                      <Label label="Top-up List" required={true} />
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
                    <div className="col-12 col-md-6">
                      <CommonInputFields
                        name="remarks"
                        label="Remarks"
                        type="textarea"
                        rows={4}
                        placeholder="Optional"
                        floatingLabel
                        noBottomMargin
                        errors={errors}
                        control={control}
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-4 mb-2">
                    <h5 className="mb-0">Bank / MFS Statements</h5>
                    <Button
                      data-testid="topup-upload-add-statement"
                      type="button"
                      size="sm"
                      variant="outline-primary"
                      onClick={() => append({ ...NEW_STATEMENT })}>
                      <MdAddCircleOutline className="me-1" size="1.1em" />
                      Add Statement
                    </Button>
                  </div>

                  {fields.map((field, index) => {
                    const rowErrors = errors?.statements?.[index];
                    return (
                      <div
                        key={field.id}
                        className="rounded p-2 mb-2"
                        style={STATEMENT_ROW_STYLE}>
                        <div className="row g-2 align-items-start">
                          <div className="col-12 col-lg-4">
                            <CommonInputFields
                              name={`statements.${index}.bankAccountId`}
                              label="Bank / MFS Account"
                              type="searchableDropdown"
                              options={bankAccountOptions}
                              labelKey="name"
                              valueKey="id"
                              isLoading={bankAccountsLoading}
                              isClearable={true}
                              optionMaxWidth="400px"
                              required={true}
                              nestedData
                              floatingLabel
                              noBottomMargin
                              errors={errors}
                              control={control}
                            />
                          </div>
                          <div className="col-6 col-lg-2">
                            <CommonInputFields
                              name={`statements.${index}.dateFrom`}
                              label="From Date"
                              type="datePicker"
                              canEdit
                              max={new Date()}
                              required={true}
                              nestedData
                              floatingLabel
                              noBottomMargin
                              errors={errors}
                              control={control}
                            />
                          </div>
                          <div className="col-6 col-lg-2">
                            <CommonInputFields
                              name={`statements.${index}.dateTo`}
                              label="To Date"
                              type="datePicker"
                              canEdit
                              min={statements?.[index]?.dateFrom ?? undefined}
                              max={new Date()}
                              required={true}
                              nestedData
                              floatingLabel
                              noBottomMargin
                              errors={errors}
                              control={control}
                            />
                          </div>
                          <div className="col-10 col-lg-3">
                            <MultiVoucherAttachment
                              control={control}
                              name={`statements.${index}.file`}
                              fileType={EXCEL_FILE_TYPES}
                              isMultipleFileUploadAllowed={false}
                              maxFiles={1}
                              fileTypeLabel={EXCEL_FILE_TYPE_LABEL}
                              customStyle={DROPZONE_STYLE}
                            />
                            {rowErrors?.file?.message && (
                              <small className="text-danger">
                                {rowErrors.file.message}
                              </small>
                            )}
                          </div>
                          <div className="col-2 col-lg-1 d-flex justify-content-end">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline-danger"
                              title="Remove this statement"
                              disabled={fields.length === 1}
                              onClick={() => remove(index)}>
                              <MdDelete size="1.1em" />
                            </Button>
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
                    <p className="text-danger m-0">
                      {errors.statements.message}
                    </p>
                  )}
                  {errors?.statements?.root?.message && (
                    <p className="text-danger m-0">
                      {errors.statements.root.message}
                    </p>
                  )}

                  <ResolveFailureAlert
                    failure={failure}
                    fallback="Nothing was uploaded."
                  />

                  <div className="d-flex flex-wrap justify-content-end gap-3 mt-3">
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
