// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import { MdUploadFile } from 'react-icons/md';
import { useNavigate, useParams } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import get from 'lodash/get';

// --- @reconciliation module ---
import useLazyGet from '@reconciliation/hooks/use-lazy-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import { suggestDateFormats } from '@reconciliation/pages/BankStatementFormat/dateFormats';
import { detectedHeaderRowNumber } from '@reconciliation/pages/BankStatementFormat/formatPreview';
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
import useLoadingSwal from '@accounting/utils/useLoadingSwal';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import { failureDetailsOf } from '../utils/topUpRun';
import {
  DROPZONE_STYLE,
  EXCEL_FILE_TYPE_LABEL,
  EXCEL_FILE_TYPES,
  fileKeyOf,
  hasValue,
  headerNames,
  isPreviewPassed
} from '../utils/topUpFormat';
import FormatPreviewPanel from './FormatPreviewPanel';
import FormatSettingsSections from './FormatSettingsSections';

const FORM_ID = 'topup-format-form';

const settingsSignature = (payload) =>
  JSON.stringify({ ...payload, id: undefined, isActive: undefined });

const DATE_SAMPLE_LIMIT = 15;
const DIALOG_POLL_MS = 50;
const REVEAL_DELAY_MS = 150;
const IGNORE = () => {};

const columnSamples = (data, values, roleKey) => {
  const names = headerNames(get(values, roleKey));
  const rows = Array.isArray(data?.topRows) ? data.topRows : [];
  const headerRow = Number(values?.headerRowNumber);
  const header = rows.find((row) => Number(row?.rowNumber) === headerRow);
  const index = (header?.cells ?? []).findIndex((cell) =>
    names.includes(
      String(cell ?? '')
        .trim()
        .toLowerCase()
    )
  );
  if (!names.length || index < 0) return [];
  const start = Number(values?.dataStartRowNumber) || headerRow + 1;
  return rows
    .filter((row) => Number(row?.rowNumber) >= start)
    .map((row) => String(row?.cells?.[index] ?? '').trim())
    .filter(Boolean)
    .slice(0, DATE_SAMPLE_LIMIT);
};

const PreviewEmptyState = ({ text }) => (
  <div
    className="rounded p-4 text-center text-muted"
    style={{ border: '1px dashed var(--border-color)' }}>
    <MdUploadFile size={32} className="mb-2" aria-hidden="true" />
    <div className="fw-semibold">{text}</div>
    <div className="fs-12">
      The file is read with the settings above. You will see it beside what was
      found - click a row or a header in it to change the settings.
    </div>
  </div>
);

const FormatFormPage = ({
  breadcrumb,
  listPath,
  getEndpoint,
  saveEndpoint,
  previewEndpoint,
  schema,
  defaultValues,
  roles,
  rolesLoading = false,
  toFormValues,
  toSavePayload,
  toPreviewBody,
  renderSelector,
  extraSettings,
  dateRoleKey,
  emptyText,
  figuresOf,
  sampleColumns,
  sampleFlagKey,
  sampleFlagLabel,
  savedLabel
}) => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { hasAddPermission, hasUpdatePermission } = useAccessPermission();
  const canSave = isEdit ? hasUpdatePermission : hasAddPermission;

  const {
    data: savedResponse,
    isLoading: loadingSaved,
    isFetching: fetchingSaved,
    error: savedError,
    refetch: refetchSaved
  } = useLazyGet(`${getEndpoint}/${id}`, isEdit && canSave ? id : null);
  const saved = isEdit ? (savedResponse?.data ?? null) : null;

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors }
  } = useForm({ resolver: yupResolver(schema), defaultValues });

  const hydratedRef = useRef(null);
  useEffect(() => {
    if (!saved || fetchingSaved || hydratedRef.current === id) return;
    hydratedRef.current = id;
    reset(toFormValues(saved));
  }, [saved, fetchingSaved, id, reset, toFormValues]);

  const values = useWatch({ control });
  const readValue = (key) => get(values, key);

  const [previewResult, setPreviewResult] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [saveFailure, setSaveFailure] = useState(null);
  const previewRef = useRef(null);

  const fileKey = fileKeyOf(values?.file);
  const signature = `${settingsSignature(toSavePayload(values))}|${fileKey}`;

  const lastFileKeyRef = useRef(fileKey);
  useEffect(() => {
    if (lastFileKeyRef.current === fileKey) return;
    lastFileKeyRef.current = fileKey;
    setPreviewResult(null);
  }, [fileKey]);

  const { mutateAsync: requestPreview } = usePost(
    previewEndpoint,
    IGNORE,
    IGNORE,
    true
  );

  const onSaveSuccess = (message) => {
    notifySuccess(message || 'Format saved');
    navigate(listPath);
  };

  const { mutate: saveFormat, isLoading: saving } = usePost(
    saveEndpoint,
    onSaveSuccess,
    (error) => setSaveFailure(failureDetailsOf(error?.response?.data))
  );

  useLoadingSwal(
    previewing || saving,
    previewing ? 'Previewing File' : 'Saving Format'
  );

  useEffect(() => {
    if (!previewResult || previewing) return undefined;
    let timer;
    const reveal = () => {
      const node = previewRef.current;
      if (!node) return;
      const { top } = node.getBoundingClientRect();
      if (top < 0 || top >= window.innerHeight * 0.75)
        node.scrollIntoView({ behavior: 'smooth', block: 'start' });
      node
        .querySelector('[data-preview-verdict]')
        ?.focus({ preventScroll: true });
    };
    const whenDialogGone = () => {
      timer = document.querySelector('.swal2-container')
        ? setTimeout(whenDialogGone, DIALOG_POLL_MS)
        : setTimeout(reveal, REVEAL_DELAY_MS);
    };
    whenDialogGone();
    return () => clearTimeout(timer);
  }, [previewResult, previewing]);

  const savedSignature = useMemo(
    () =>
      saved ? settingsSignature(toSavePayload(toFormValues(saved))) : null,
    [saved, toSavePayload, toFormValues]
  );
  const isUnchangedEdit =
    isEdit &&
    Boolean(savedSignature) &&
    savedSignature === settingsSignature(toSavePayload(values));

  const dateSamples = useMemo(
    () =>
      dateRoleKey && previewResult?.data
        ? columnSamples(previewResult.data, values, dateRoleKey)
        : [],
    [previewResult, values, dateRoleKey]
  );
  const dateMatches = useMemo(
    () => suggestDateFormats(dateSamples),
    [dateSamples]
  );

  const isPreviewCurrent =
    Boolean(previewResult) && previewResult.signature === signature;
  const hasRequiredColumns = roles
    .filter((role) => role.required)
    .every((role) => hasValue(readValue(role.key)));
  const hasRows =
    hasValue(values?.headerRowNumber) && hasValue(values?.dataStartRowNumber);

  const canSaveNow =
    canSave &&
    !saving &&
    (isUnchangedEdit ||
      (isPreviewCurrent && previewResult.ok && hasRequiredColumns && hasRows));

  const saveHint = (() => {
    if (canSaveNow) return null;
    if (!previewResult)
      return isEdit
        ? 'Preview a sample file to save the changes.'
        : 'Attach a sample file and press Preview.';
    if (!isPreviewCurrent)
      return 'You changed the format - preview again to save.';
    if (!previewResult.ok)
      return 'Fix what the preview found, then preview again.';
    if (!hasRows) return 'Set the header row and the first data row to save.';
    if (!hasRequiredColumns) return 'Map every required column to save.';
    return null;
  })();

  const dismissedRef = useRef(new Set());

  const adoptMatchedColumns = (data, sent, detectRows) => {
    const adopted = {};
    const headerRow = detectRows ? detectedHeaderRowNumber(data) : null;
    if (headerRow) {
      adopted.headerRowNumber = String(headerRow);
      adopted.dataStartRowNumber = String(headerRow + 1);
    }
    (data?.columns ?? []).forEach((column) => {
      const role = roles.find(
        (item) =>
          String(item.previewField).toLowerCase() ===
          String(column?.field ?? '').toLowerCase()
      );
      if (!role || hasValue(get(sent, role.key))) return;
      if (dismissedRef.current.has(role.key)) return;
      if (hasValue(column?.matchedHeader))
        adopted[role.key] = String(column.matchedHeader).trim();
    });
    Object.entries(adopted).forEach(([name, value]) =>
      setValue(name, value, { shouldDirty: true })
    );
    return Object.keys(adopted).length ? getValues() : null;
  };

  const fetchPreview = async (file, current) => {
    const body = toPreviewBody(current);
    body.append('file', file);
    const sentSignature = `${settingsSignature(toSavePayload(current))}|${fileKeyOf(current?.file)}`;
    try {
      const response = await requestPreview(body);
      const data = response?.data?.data;
      const details = failureDetailsOf({
        message: response?.data?.message,
        data
      });
      return {
        ...details,
        ok: isPreviewPassed(data, details.failures),
        data,
        signature: sentSignature
      };
    } catch (error) {
      const errorBody = error?.response?.data;
      return {
        ...failureDetailsOf(errorBody),
        ok: false,
        data: errorBody?.data ?? null,
        signature: sentSignature
      };
    }
  };

  const runPreview = async ({ detectRows = false } = {}) => {
    const current = getValues();
    const file = current?.file?.[0]?.file;
    if (!file) return;

    setSaveFailure(null);
    setPreviewResult(null);
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();

    setPreviewing(true);
    try {
      const sent = detectRows
        ? { ...current, headerRowNumber: '', dataStartRowNumber: '' }
        : current;
      let outcome = await fetchPreview(file, sent);
      const adopted = adoptMatchedColumns(outcome.data, sent, detectRows);
      if (adopted || detectRows)
        outcome = await fetchPreview(file, adopted ?? getValues());
      setPreviewResult(outcome);
    } finally {
      setPreviewing(false);
    }
  };

  const previewedFileRef = useRef(null);
  const handlePreview = handleSubmit(() => {
    const isFirstForFile = previewedFileRef.current !== fileKey;
    previewedFileRef.current = fileKey;
    if (isFirstForFile) dismissedRef.current = new Set();
    return runPreview({ detectRows: isFirstForFile && !isEdit });
  });

  const handleSave = () => {
    if (!canSaveNow) return;
    setSaveFailure(null);
    saveFormat(toSavePayload(getValues(), isEdit ? (saved?.id ?? id) : null));
  };

  const setField = (name, value) =>
    setValue(name, value, { shouldDirty: true });

  const applyFromPreview = (name, value) => {
    if (roles.some((role) => role.key === name)) {
      if (hasValue(value)) dismissedRef.current.delete(name);
      else dismissedRef.current.add(name);
    }
    setField(name, value);
  };

  const setHeaderRow = (rowNumber) => {
    setField('headerRowNumber', String(rowNumber));
    setField('dataStartRowNumber', String(rowNumber + 1));
  };

  const pageTitle = (
    <AccPageTitle
      motherMenu={breadcrumb.TITLE_TEXT}
      activeMenu={breadcrumb.PAGE_TITLE}
      subMenus={[isEdit ? 'Update' : 'Create']}
      isBack={true}
    />
  );

  if (!canSave) {
    return (
      <>
        {pageTitle}
        <UnauthorizedError />
      </>
    );
  }

  if (isEdit && !saved) {
    return (
      <>
        {pageTitle}
        <div className="card">
          <div className="card-body">
            {loadingSaved ? (
              <Loading />
            ) : (
              <div className="text-danger">
                {savedError?.message || 'The format could not be loaded.'}{' '}
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="p-0 align-baseline"
                  onClick={() => refetchSaved()}>
                  Try again
                </Button>
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  const fieldProps = {
    floatingLabel: true,
    noBottomMargin: true,
    errors,
    control
  };

  return (
    <>
      {pageTitle}

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header border-bottom">
              <h4 className="card-title mb-0">
                {isEdit ? breadcrumb.UPDATE : breadcrumb.CREATE}
              </h4>
            </div>

            <div className="card-body">
              <form id={FORM_ID} onSubmit={handlePreview} noValidate>
                <div className="row g-3 align-items-start">
                  <div className="col-12 col-md-5 col-xl-4">
                    {renderSelector({ fieldProps, setValue: setField, saved })}
                    <div className="mt-2">
                      <CommonInputFields
                        name="isActive"
                        type="status"
                        errors={errors}
                        control={control}
                      />
                    </div>
                  </div>

                  <div className="col-12 col-md-7 col-xl-8">
                    <Label label="Sample File" required={true} />
                    <MultiVoucherAttachment
                      control={control}
                      name="file"
                      fileType={EXCEL_FILE_TYPES}
                      isMultipleFileUploadAllowed={false}
                      maxFiles={1}
                      fileTypeLabel={EXCEL_FILE_TYPE_LABEL}
                      customStyle={DROPZONE_STYLE}
                    />
                    {errors?.file?.message && (
                      <small className="text-danger">
                        {errors.file.message}
                      </small>
                    )}
                  </div>
                </div>

                <FormatSettingsSections
                  control={control}
                  errors={errors}
                  values={values}
                  extraSettings={extraSettings?.(values) ?? []}
                  dateSamples={dateSamples}
                  dateMatches={dateMatches}
                  onPickDate={(format) => setField('dateFormats', format)}
                />
              </form>

              <div className="mt-4">
                {previewResult ? (
                  <FormatPreviewPanel
                    ref={previewRef}
                    result={previewResult}
                    isStale={!isPreviewCurrent}
                    values={values}
                    roles={roles}
                    readValue={readValue}
                    figures={
                      previewResult.data ? figuresOf(previewResult.data) : []
                    }
                    sampleColumns={sampleColumns}
                    sampleFlagKey={sampleFlagKey}
                    sampleFlagLabel={sampleFlagLabel}
                    onApply={applyFromPreview}
                    onSetHeaderRow={setHeaderRow}
                    onSetDataStart={(rowNumber) =>
                      setField('dataStartRowNumber', String(rowNumber))
                    }
                    onSelectSheet={(index) =>
                      setField('sheetIndex', String(index))
                    }
                  />
                ) : (
                  <PreviewEmptyState text={isEdit ? savedLabel : emptyText} />
                )}
              </div>

              {saveFailure && (
                <div
                  className="rounded py-2 px-3 mt-3"
                  style={noteStyle('danger')}>
                  <div className="fw-bold">
                    {saveFailure.message || 'The format could not be saved.'}
                  </div>
                  {saveFailure.failures.length > 0 && (
                    <ul className="mb-0 ps-3">
                      {saveFailure.failures.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="d-flex flex-wrap align-items-center justify-content-end gap-2 mt-4 pt-3 border-top">
                {saveHint && (
                  <span className="text-muted fs-12">{saveHint}</span>
                )}
                <Button
                  type="button"
                  variant="outline-secondary"
                  disabled={previewing || saving}
                  onClick={() => navigate(listPath)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form={FORM_ID}
                  data-testid="topup-format-preview"
                  variant="secondary"
                  disabled={previewing || saving || rolesLoading}>
                  {previewing ? 'Previewing...' : 'Preview'}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  disabled={!canSaveNow}
                  onClick={handleSave}
                  data-testid="topup-format-save">
                  {saving ? 'Saving...' : isEdit ? 'Update' : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FormatFormPage;
