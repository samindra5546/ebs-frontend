// --- third-party packages ---
import { useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { BsArrowLeft } from 'react-icons/bs';
import {
  MdAddCircle,
  MdCheckCircle,
  MdDownload,
  MdError,
  MdRemoveCircle,
  MdWarning
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @revenue module ---
import { API } from '@revenue/api/endPoint';
import useGET from '@revenue/hooks/use-get.hook';
import usePost from '@revenue/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@revenue/Utils/breadcrumbText';
import {
  EXCEL_FILE_TYPE_LABEL,
  EXCEL_FILE_TYPES
} from '@revenue/Utils/excelFileTypes';
import revenueAxiosInstance from '@revenue/Utils/revenueAxiosInstance';

// --- other modules ---
import MultiVoucherAttachment from '@accounting/components/GLmodule/Helpers365/MultiVoucherAttachment';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields, {
  Label
} from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import addFilesSchema, { hasType } from './addFilesSchema';

const { TITLE_TEXT, ADD_FILES_TITLE_TEXT } = BREADCRUMB_TEXT.addFiles;

const EMPTY_ROW = { excelType: '', file: [] };

const DROPZONE_STYLE = { minHeight: '5rem', maxHeight: '7rem' };

const ICON_SIZE = 30;

// importResult.errors is `[{ rowNumber, messages: [string] }]`; only the
// messages are shown (each already names its row). Plain strings and
// `{ message }` objects are still accepted. One entry can carry several
// messages, hence the flat list.
const errorTexts = (error) => {
  if (typeof error === 'string') return [error];
  if (Array.isArray(error?.messages)) return error.messages;
  return [error?.message || error?.error || JSON.stringify(error)];
};

/**
 * One file's outcome, flattened for the result modal. A file is a failure when
 * its own statusCode is >= 400 (its `data` may then be null, so the top-level
 * message is the fallback) or when the import rejected rows.
 */
const toFileResult = (result) => {
  const info = result?.data ?? {};
  const errors = (info?.importResult?.errors ?? []).flatMap(errorTexts);
  const requestFailed = Number(result?.statusCode) >= 400;
  const warning = (key) =>
    info?.importResult?.[key] ?? info?.[key] ?? result?.[key];

  return {
    fileName: result?.fileName ?? info?.fileName,
    statusName: info?.statusName || (requestFailed ? 'Failed' : ''),
    statusMessage: info?.statusMessage || result?.message,
    errors,
    errorsTruncated: !!info?.importResult?.errorsTruncated,
    // The backend's own error log for the rejected rows, when it made one.
    errorFileKey: info?.importResult?.errorFileKey,
    errorFileName: info?.importResult?.errorFileName,
    // Warnings (e.g. "Capping Import Warnings"): all three are null when there
    // are none, in which case nothing warning-related is shown.
    // Read from importResult, falling back to the file's own `data` and the
    // top level, since where the backend nests them is not confirmed.
    warningCount: Number(warning('warningCount')) || 0,
    warningFileKey: warning('warningFileKey'),
    warningFileName: warning('warningFileName'),
    ok: !requestFailed && errors.length === 0
  };
};

const AddFiles = () => {
  const navigate = useNavigate();

  const {
    data: typesResponse,
    isFetching: typesLoading,
    isError: typesError
  } = useGET(API.EXCEL_TYPES, null, true);

  const excelTypes = useMemo(() => typesResponse?.data ?? [], [typesResponse]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(addFilesSchema),
    // Validate as the user edits so each rule shows up under its own field,
    // not only after the first Submit.
    mode: 'onChange',
    defaultValues: { rows: [{ ...EMPTY_ROW }] }
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'rows' });
  const rows = useWatch({ control, name: 'rows' });

  // One row per type at most: with 3 types only 3 files can be added.
  const maxRows = excelTypes.length || 1;
  const canAddRow = fields.length < maxRows;
  const canRemoveRow = fields.length > 1;

  /**
   * The dropdown for one row. A type another row already holds stays in the
   * list but is `disabled` - AccReactSelectInputController hands that straight
   * to react-select's `isOptionDisabled`, so it renders greyed out. The row's
   * OWN type is not disabled, otherwise its current selection would grey out.
   */
  const optionsForRow = (rowIndex) => {
    const takenElsewhere = new Set(
      (rows ?? [])
        .filter((row, index) => index !== rowIndex && hasType(row?.excelType))
        .map((row) => row.excelType)
    );

    return excelTypes.map((type) => ({
      ...type,
      disabled: takenElsewhere.has(type.id)
    }));
  };

  // Cancel drops every added row and its file, back to the single empty row the
  // page opens with. A fresh object, not EMPTY_ROW itself, so the form never
  // holds a reference to the shared constant.
  const handleCancel = () => reset({ rows: [{ ...EMPTY_ROW }] });

  // The upload answers per FILE, each with its own statusCode, under an overall
  // success - so a 2xx does not mean every file was accepted. Every outcome,
  // good or bad, goes to the result modal (no toasts). On a failure the page
  // STAYS with the form untouched; only a fully successful upload goes back to
  // the list, once the modal is closed.
  //
  // ⚠ Staying means a retry re-sends every row, including files that were
  // accepted the first time.
  const [uploadResults, setUploadResults] = useState(null);

  const onUploadSuccess = (message, results) => {
    setUploadResults({
      message,
      files: (Array.isArray(results) ? results : []).map(toFileResult)
    });
  };

  // A request-level failure (the whole upload rejected) uses the same modal.
  const onUploadError = (error) => {
    const body = error?.response?.data;

    setUploadResults({
      message: body?.message || error?.message || 'Upload failed',
      files: Array.isArray(body?.data) ? body.data.map(toFileResult) : []
    });
  };

  const resultsAllOk =
    uploadResults?.files?.length > 0 && uploadResults.files.every((f) => f.ok);

  const closeResults = () => {
    setUploadResults(null);
    if (resultsAllOk) navigate(-1);
  };

  // The error log is a private file: it needs the Bearer token, so it is
  // fetched as a blob through the revenue axios instance and saved from an
  // object URL. `downloadingKey` is the key in flight, so only that link shows
  // its busy state.
  const [downloadingKey, setDownloadingKey] = useState(null);

  const downloadLogFile = async (fileKey, fileName, fallbackName) => {
    setDownloadingKey(fileKey);
    try {
      const response = await revenueAxiosInstance.get(API.DOWNLOAD_FILE, {
        params: { key: fileKey },
        responseType: 'blob'
      });
      const blobUrl = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.style.display = 'none';
      link.href = blobUrl;
      link.download = fileName || fileKey.split('/').pop() || fallbackName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      // No toast (by request): the link just returns to its idle state below.
    } finally {
      setDownloadingKey(null);
    }
  };

  const { mutate: uploadFiles, isLoading: uploading } = usePost(
    API.UPLOAD_FILES,
    onUploadSuccess,
    onUploadError,
    // multipart
    true
  );

  // The mapping check that runs before the upload, and the names of the types
  // whose columns are not mapped yet (drives the "map your columns" modal).
  const [checkingMapping, setCheckingMapping] = useState(false);
  const [unmappedTypes, setUnmappedTypes] = useState([]);

  /**
   * One form field per type, named `<type>Files` in camelCase - CAPPING ->
   * `cappingFiles`, built off the name the API itself returned so a new type
   * needs no change here. The File is `attachment.file`: MultiVoucherAttachment
   * stores a wrapper, not the File.
   */
  const onSubmit = async (data) => {
    const picked = data.rows
      .map((row) => ({
        typeId: row.excelType,
        typeName: excelTypes.find((type) => type.id === row.excelType)?.name,
        file: row.file?.[0]?.file
      }))
      .filter((item) => item.typeName && item.file);

    // Every file's columns must already be mapped BEFORE anything is uploaded.
    // All are asked at once; one unmapped (or unanswered) file stops the whole
    // upload, so a half-imported set can never happen.
    setCheckingMapping(true);
    try {
      const answers = await Promise.all(
        picked.map(async ({ typeId, file }) => {
          const body = new FormData();
          body.append('formFile', file);
          const response = await revenueAxiosInstance.post(
            `${API.MAPPING_STATUS}?fileId=${typeId}`,
            body,
            { headers: { 'Content-Type': 'multipart/form-data' } }
          );
          return !!response?.data?.data?.isMapped;
        })
      );

      const unmapped = picked.filter((_, index) => !answers[index]);
      if (unmapped.length > 0) {
        setUnmappedTypes(unmapped.map((item) => item.typeName));
        return;
      }
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Could not check the column mapping'
      );
      return;
    } finally {
      setCheckingMapping(false);
    }

    const formData = new FormData();
    picked.forEach(({ typeName, file }) => {
      formData.append(`${typeName.toLowerCase()}Files`, file);
    });

    uploadFiles(formData);
  };

  const iconButtonStyle = (enabled, color) => ({
    color: enabled ? color : 'var(--text-muted)',
    cursor: enabled ? 'pointer' : 'not-allowed',
    opacity: enabled ? 1 : 0.5
  });

  return (
    <>
      <CommonModal
        show={unmappedTypes.length > 0}
        onClose={() => setUnmappedTypes([])}
        closeOnEscape
        showCloseButton
        size="md">
        <div className="text-center">
          <MdWarning
            size={56}
            className="mb-2"
            style={{ color: 'var(--warning)' }}
          />
          <h5 className="mb-2">Columns are not mapped</h5>
          <p className="text-muted mb-2">
            The column headers in your {unmappedTypes.join(', ')}{' '}
            {unmappedTypes.length > 1 ? 'files do' : 'file does'} not match the
            saved column mapping, so nothing has been uploaded.
          </p>
          <p className="mb-4">
            Go to Column Mapping, map the columns for{' '}
            {unmappedTypes.length > 1 ? 'these file types' : 'this file type'},
            then upload again.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/column-mapping')}>
            Go to Column Mapping
          </button>
        </div>
      </CommonModal>

      <CommonModal
        show={!!uploadResults}
        onClose={closeResults}
        closeOnEscape
        showCloseButton
        size="lg">
        <div className="text-center mb-4">
          {resultsAllOk ? (
            <MdCheckCircle size={56} className="text-success mb-2" />
          ) : (
            <MdError size={56} className="text-danger mb-2" />
          )}
          <h5 className="mb-1">
            {resultsAllOk ? 'Upload Completed' : 'Upload Failed'}
          </h5>
          <p className="text-muted mb-0">{uploadResults?.message}</p>
        </div>

        {uploadResults?.files?.map((file) => (
          <div key={file.fileName} className="border rounded p-3 mb-3">
            <div className="d-flex justify-content-between align-items-start gap-3">
              <strong style={{ minWidth: 0, wordBreak: 'break-word' }}>
                {file.fileName}
              </strong>
              <span className={file.ok ? 'text-success' : 'text-danger'}>
                {file.statusName}
              </span>
            </div>
            <div className="text-muted">{file.statusMessage}</div>

            {/* Failed uploads only: the backend's error log for this file. */}
            {!file.ok && file.errorFileKey && (
              <div>
                <button
                  type="button"
                  className="btn btn-link p-0 mt-1 d-inline-flex align-items-center gap-1"
                  style={{ color: 'var(--danger)' }}
                  disabled={downloadingKey === file.errorFileKey}
                  onClick={() =>
                    downloadLogFile(
                      file.errorFileKey,
                      file.errorFileName,
                      'error-log'
                    )
                  }>
                  <MdDownload size={18} />
                  {downloadingKey === file.errorFileKey
                    ? 'Downloading...'
                    : 'Download Error Log'}
                </button>
              </div>
            )}

            {/* Warnings, only when the backend reported any. With errors too,
                the static notice goes between the two downloads. */}
            {file.warningFileKey && (
              <>
                {file.errorFileKey && !file.ok && (
                  <div className="mt-1 fw-bold">
                    {file.warningCount} warning(s) found; download the warning
                    file for details and resolve the warning issues, otherwise
                    the transactions will not be generated.
                  </div>
                )}
                <div>
                  <button
                    type="button"
                    className="btn btn-link p-0 mt-1 d-inline-flex align-items-center gap-1"
                    style={{ color: 'var(--warning)' }}
                    disabled={downloadingKey === file.warningFileKey}
                    onClick={() =>
                      downloadLogFile(
                        file.warningFileKey,
                        file.warningFileName,
                        'warning-log'
                      )
                    }>
                    <MdDownload size={18} />
                    {downloadingKey === file.warningFileKey
                      ? 'Downloading...'
                      : 'Download Warning Log'}
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </CommonModal>

      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={ADD_FILES_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">{ADD_FILES_TITLE_TEXT}</h4>
              {/* Same button as Asset Registration's create page. */}
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              {typesError && (
                <div className="alert alert-danger" role="alert">
                  Could not load the file types. Try refreshing the page.
                </div>
              )}

              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="d-flex align-items-start gap-3 border rounded p-3 mb-3">
                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="row">
                      <div className="col-md-6">
                        <CommonInputFields
                          control={control}
                          errors={errors}
                          type="searchableDropdown"
                          name={`rows.${index}.excelType`}
                          label="Type"
                          required
                          // Required for a dotted name - without it the field
                          // layout does a flat `errors[name]` lookup that
                          // never matches a nested path.
                          nestedData
                          options={optionsForRow(index)}
                          isLoading={typesLoading}
                        />
                      </div>
                    </div>

                    <Label label="Upload File" required />
                    <MultiVoucherAttachment
                      control={control}
                      name={`rows.${index}.file`}
                      fileType={EXCEL_FILE_TYPES}
                      fileTypeLabel={EXCEL_FILE_TYPE_LABEL}
                      maxFileSizeMB={10}
                      // One workbook per row, enforced two ways: no
                      // multi-select in the dialog, and a hard cap on what the
                      // field can hold.
                      isMultipleFileUploadAllowed={false}
                      maxFiles={1}
                      customStyle={DROPZONE_STYLE}
                    />
                    {errors?.rows?.[index]?.file?.message && (
                      <small className="text-danger">
                        {errors.rows[index].file.message}
                      </small>
                    )}
                  </div>

                  <div className="d-flex align-items-center gap-1 pt-4">
                    <button
                      type="button"
                      className="btn p-0 border-0 bg-transparent lh-1"
                      title={
                        canAddRow
                          ? 'Add another type and file'
                          : 'Every type already has a row'
                      }
                      aria-label="Add row"
                      disabled={!canAddRow}
                      onClick={() => append({ ...EMPTY_ROW })}
                      style={iconButtonStyle(canAddRow, 'var(--success)')}>
                      <MdAddCircle size={ICON_SIZE} />
                    </button>
                    <button
                      type="button"
                      className="btn p-0 border-0 bg-transparent lh-1"
                      title={
                        canRemoveRow ? 'Remove this row' : 'At least one row'
                      }
                      aria-label="Remove row"
                      disabled={!canRemoveRow}
                      onClick={() => remove(index)}
                      style={iconButtonStyle(canRemoveRow, 'var(--danger)')}>
                      <MdRemoveCircle size={ICON_SIZE} />
                    </button>
                  </div>
                </div>
              ))}

              <div className="d-flex justify-content-end gap-3 mt-3">
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={uploading || checkingMapping}
                  onClick={handleCancel}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={uploading || checkingMapping}
                  onClick={handleSubmit(onSubmit)}>
                  {uploading || checkingMapping ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddFiles;
