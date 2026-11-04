// --- third-party packages ---
import {
  Fragment,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { ProgressBar, Button, Table } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import { BsFileEarmarkExcel } from 'react-icons/bs';
import { MdDelete, MdDownload } from 'react-icons/md';
import Swal from 'sweetalert2';
// import * as XLSX from 'xlsx'; // only used by the commented-out header check
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import ColumnMapping from '@accounting/components/centralconfiguration/data-upload/ColumnMapping';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import TableLoaderSkeleton, {
  ReactPagination
} from '@accounting/components/common/DataTable/TableHelpers';
import LoadingButton from '@accounting/components/common/LoadingButton';
import TableNoDataFound from '@accounting/components/common/TableNoDataFound';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import useUploadSocket from '@accounting/hooks/useSocket';
// import useUploadSocket_ from '@accounting/hooks/useSocket_plainWS';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifyError } from '@accounting/utils/customToast';
import { toPositiveIntOrNull } from '@accounting/utils/other-text';

// --- other modules ---
import FormPermissionWrapper from '@/common/components/AuthorizationComponents/FormPermissionWrapper';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { ThemeContext } from '@/context/ThemeContext';
import { getAccessToken } from '@/utilities/localStorage';
import CustomAttachment from '@requisition/components/custom/CustomAttachment';

export default function DataUpload() {
  const {
    handleSubmit,
    control,
    reset,
    getValues,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      yup.object().shape({
        excelTypeId: yup.number().required('Excel File Id required.'),
        files: yup.mixed().required('File is required.')
      })
    ),
    defaultValues: {
      excelTypeId: null,
      files: null
    }
  });

  const selectedExcelTypeId = useWatch({
    control: control,
    name: 'excelTypeId'
  });

  const selectedFiles = useWatch({ control: control, name: 'files' });

  // Column matching: the file's own headers vs the system's, mapped by the user.
  // `key` remounts the table so a fresh response replaces earlier selections.
  const [columnHeaderData, setColumnHeaderData] = useState(null);
  const [columnHeaderKey, setColumnHeaderKey] = useState(0);

  // A different file or Excel type invalidates the matched table on screen (it
  // describes the previous file), so it is dropped until Process is run again.
  useEffect(() => {
    setColumnHeaderData(null);
    // The previous run's error log belongs to the old file.
    setShowErrTable(false);
    // So does its failure message (e.g. "Data upload failed due to validation errors.").
    setFileError(null);
    // And the socket's latched result (failed / error log id), or the error
    // table comes straight back the next time it is shown.
    resetProgress();
  }, [selectedFiles, selectedExcelTypeId]);

  // Saving the mapping is the last step the user takes: the upload follows on
  // its own, with the file that is still selected.
  const handleMappingSaved = () => {
    setColumnHeaderData(null);
    startUpload(getValues('files')?.[0]);
  };

  // Process flow: ask the server whether this file's columns are already
  // matched. Matched -> offer to upload straight away; declined, or not
  // matched -> show the column table, whose Save then uploads.
  const { mutate: fetchColumnHeader, isLoading: isMatchingColumns } = usePost(
    `${API.GetColumnHeader}?fileId=${selectedExcelTypeId}`,
    async (_message, data) => {
      if (data?.isMapped) {
        // A file with more columns than the system uses still matches; the
        // extras are ignored, so the question says so instead of a bare "all
        // matched".
        const extraColumnCount = Math.max(
          (data?.uploadedHeaders?.length ?? 0) -
            (data?.systemHeaders?.length ?? 0),
          0
        );
        const question =
          extraColumnCount > 0
            ? `Your file has ${extraColumnCount} extra column${extraColumnCount > 1 ? 's' : ''} that the system does not use. The other columns are matched. Do you still want to upload?`
            : 'All columns are matched. Do you want to upload?';

        const { isConfirmed } = await Swal.fire({
          text: question,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Yes',
          cancelButtonText: 'No',
          // No on the left, Yes on the right (SweetAlert puts confirm first).
          reverseButtons: true,
          allowOutsideClick: false,
          allowEscapeKey: false
        });

        if (isConfirmed) {
          startUpload(getValues('files')?.[0]);
          return;
        }
      }

      setColumnHeaderData(data);
      setColumnHeaderKey((k) => k + 1);
    },
    undefined,
    true
  );

  const handleProcess = (data) => {
    const file = data?.files?.[0];
    if (!file) return;

    // Processing the same file again: the last run's errors are old news the
    // moment the user asks for another go.
    setFileError(null);
    setShowErrTable(false);
    resetProgress();

    const formData = new FormData();
    formData.append('formFile', file);
    fetchColumnHeader(formData);
  };

  const { data: { data: apiExcelTypes = [] } = {} } = useGET(
    'api/DataUpload/GetDropdownForExcel'
  );

  const excelTypes = [
    // {
    //   name: 'Any',
    //   id: 99999
    // },
    ...apiExcelTypes
  ];

  // Disabled for now: the upload no longer checks the file's headers against
  // this GET, it goes straight to the server (see onSubmit).
  // const { data: { data: selectedExcelColumnHeader } = {} } = useGET(
  //   'api/DataUpload/GetColumnHeader',
  //   { fileId: selectedExcelTypeId },
  //   !!selectedExcelTypeId && parseInt(selectedExcelTypeId) !== 99999
  // );

  // const checkColumns = (header) => {
  //   if (!Array.isArray(selectedExcelColumnHeader) || !Array.isArray(header)) {
  //     return false;
  //   }
  //
  //   if (selectedExcelColumnHeader.length !== header.length) {
  //     return false;
  //   }
  //
  //   const isValid = selectedExcelColumnHeader?.every((col, index) => {
  //     return col?.name?.toLowerCase() === header?.[index]?.toLowerCase();
  //   });
  //   return isValid;
  // };

  const { downloadExcel, isLoading: excelDownloading } = useExcelDownload();

  const downloadUrl = `api/DataUpload/ExcelFormatDownload?fileId=${selectedExcelTypeId}`;

  const fileName = excelTypes?.find(
    (type) => type?.id === selectedExcelTypeId
  )?.name;

  const handleDownloadExcel = () =>
    downloadExcel(downloadUrl, {}, `${fileName}-file-format`);

  // The Upload button used to be gated on socket progress alone, which only
  // starts once the SERVER has accepted the file. Everything before that -
  // FileReader, the XLSX parse, the upload request, the server's own ack - left
  // the button live, and on a large workbook that window is seconds long. A
  // second click started a second FileReader and a second upload under the
  // SAME sessionId (it is useMemo'd once per mount), so both uploads reported
  // onto one socket channel.
  //
  // Latched the moment onSubmit runs instead. Ref AND state on purpose: the ref
  // is the guard, because two clicks can land before React has re-rendered with
  // the button disabled; the state is what actually disables it.
  const isUploadingRef = useRef(false);
  const [isUploading, setIsUploading] = useState(false);

  const beginUpload = () => {
    isUploadingRef.current = true;
    setIsUploading(true);
  };

  const endUpload = () => {
    isUploadingRef.current = false;
    setIsUploading(false);
  };

  const handleReset = () => {
    reset();
    setFileError(null);
    setColumnHeaderData(null);
    // Also the manual escape hatch: Clear stays enabled while uploading, so a
    // run whose socket never reports back can be released.
    endUpload();
  };

  const successCallback = (data) => console.log(`Response: ${data}`);

  const sessionId = useMemo(() => `session-${Date.now()}`, []);
  const fileUploadUrl = `api/DataUpload/UploadExcelFile?fieldType=${parseInt(selectedExcelTypeId) === 99999 ? 8 : selectedExcelTypeId}&sessionId=${sessionId}`;

  // here the call back will always be success the real error will be inside the socket response
  // usePost toasts by default, but a default handler would leave the latch set
  // and the button disabled forever - so the handler is explicit here, and
  // repeats the same message the default one would have shown.
  const handleUploadError = (error) => {
    endUpload();
    notifyError(error?.response?.data?.message || 'Error occurred');
  };

  const { mutate: fileUploadMutation } = usePost(
    fileUploadUrl,
    successCallback,
    handleUploadError
  );

  const [fileError, setFileError] = useState(null);

  // const [startConnection, setStartConnection] = useState(false);
  const accessToken = getAccessToken();

  const {
    progress,
    status,
    isCompleted,
    isFailed,
    errorLogId,
    socketMessage,
    connectionError,
    resetProgress
  } = useUploadSocket(sessionId, accessToken, true);

  // const { progress, status, isCompleted, isFailed, errorLogId } =
  //   useUploadSocket_(sessionId, accessToken, true);
  // useUploadSocket_(sessionId, accessToken, startConnection);

  const progressPercentage = toPositiveIntOrNull(progress);

  useEffect(() => {
    if (isFailed) return;
    if (!isCompleted) return;

    // Completing WITH an error log still ends the upload - only the success
    // dialog and the form reset are conditional on there being no errors.
    // Releasing inside the `!errorLogId` branch alone would leave the button
    // stuck after a run that finished with row errors.
    endUpload();

    if (!errorLogId) {
      Swal.fire({
        text: `${socketMessage}`,
        icon: 'success'
      });
      handleReset();
      setShowErrTable(false);
    }
  }, [isCompleted, errorLogId, isFailed, socketMessage]);

  useEffect(() => {
    if (isFailed) {
      endUpload();
      setShowErrTable(true);
      setFileError(`${socketMessage}`);
    }
  }, [isFailed, socketMessage]);

  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';

  const [page, setPage] = useState(1);
  const [showErrTable, setShowErrTable] = useState(true);

  const { data: errorData, loading: loadingErrorTable } = useGET(
    `api/ErrorLog/${errorLogId}?PageNumber=${page}`,
    null,
    !!errorLogId
  );

  // Runs after the column check: straight from the "All columns are matched"
  // dialog, or right after the mapping is saved.
  const startUpload = (file) => {
    // Guarded on the ref rather than `isUploading`: a second click can be
    // dispatched before React has re-rendered the disabled button.
    if (isUploadingRef.current) return;

    if (!file) return;

    // Held from here until either the socket reports the run finished or one
    // of the bail-outs below fires - NOT released on a successful POST, since
    // that only means the server accepted the file and the socket has yet to
    // start reporting.
    beginUpload();

    // Direct upload: the local header check is switched off for now (the old
    // FileReader + XLSX parse + checkColumns flow is kept below, commented out).
    setFileError(null);

    const formData = new FormData();
    formData.append('file', file);

    // A new server run starts here - drop the previous run's socket state
    // (and its error-log page) so this one is judged on its own frames.
    resetProgress();
    setPage(1);
    // The error log is hidden on a file change; this run may produce its own.
    setShowErrTable(true);

    fileUploadMutation(formData);

    // // Read File
    // const reader = new FileReader();
    //
    // // There was no onerror handler at all - an unreadable file simply did
    // // nothing. Now that the button latches on it, it has to release too.
    // reader.onerror = () => {
    //   endUpload();
    //   setFileError('Could not read the selected file. Please try again.');
    // };
    //
    // reader.onload = async (e) => {
    //   const data = new Uint8Array(e.target.result);
    //   const workbook = XLSX.read(data, { type: 'array' });
    //   const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    //   const sheetData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
    //
    //   // Match Heading
    //   const headerRow = sheetData[0];
    //   const isValid =
    //     checkColumns(headerRow) || parseInt(selectedExcelTypeId) === 99999;
    //
    //   if (isValid) {
    //     setFileError(null);
    //
    //     const formData = new FormData();
    //     formData.append('file', file);
    //
    //     // setStartConnection(true);
    //
    //     // A new server run starts here - drop the previous run's socket state
    //     // (and its error-log page) so this one is judged on its own frames.
    //     resetProgress();
    //     setPage(1);
    //
    //     fileUploadMutation(formData);
    //   } else {
    //     setFileError(
    //       'Invalid column structure. please check your local file column header with provided one.'
    //     );
    //     endUpload();
    //   }
    // };
    // reader.readAsArrayBuffer(file);
  };

  const headings = [
    {
      key: 'rowNumber',
      label: 'Row Number',
      className: 'text-center'
    }
  ];

  // Server-side processing, reported over the socket. A finished run (either
  // way) or a dead connection is never "processing", whatever progress the
  // last frame carried - a failure at 40% used to leave the bar up and Clear
  // disabled for good. connectionError is surfaced below the bar.
  const isProcessing =
    !isCompleted &&
    !isFailed &&
    !connectionError &&
    progressPercentage > 0 &&
    progressPercentage < 100;

  // Submit covers the whole run, client-side work included; Clear stays on the
  // narrower condition so it remains an escape hatch if a run never reports.
  const isDisabled = isUploading || isProcessing;

  //Error Download
  const [isDownloadingError, setIsDownloadingError] = useState(false);

  const handleExport = async () => {
    if (!errorLogId) return;

    setIsDownloadingError(true);
    try {
      const response = await accountingAxiosInstance.get(
        `api/ErrorLog/${errorLogId}/Download`,
        { responseType: 'blob' }
      );

      const excelBlob = new Blob([response.data], {
        type: response.headers['content-type']
      });

      const url = window.URL.createObjectURL(excelBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName
        ? `${fileName}-error-log-${errorLogId}.xlsx`
        : `error-log-${errorLogId}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Download failed:', err);
      Swal.fire({
        text: 'Failed to download error log file',
        icon: 'error'
      });
    } finally {
      setIsDownloadingError(false);
    }
  };

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={'Data Upload'}
        motherMenu={BREADCRUMB_TEXT?.config?.CONFIG_TITLE_TXT}
        pageContent={'Data Upload'}
      />
      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AccountingComponentCode?.Add}
          isUpdating={false}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Data Upload</h4>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit(handleProcess)}>
                  <div className="row">
                    <div className="col-lg-6">
                      <div className="row flex-column align-items-end justify-content-between">
                        <CommonInputFields
                          label={`Select Excel Type`}
                          name={'excelTypeId'}
                          placeholder={'-- Select a excel type --'}
                          type={'searchableDropdown'}
                          control={control}
                          options={excelTypes}
                          errors={errors}
                          floatingLabel
                          required
                          isClearable
                          readOnly={isDisabled}
                        />

                        {/* The template download, as a callout rather than a
                            link.

                            It was a bare underlined `text-primary` button,
                            which the July rebrand made almost unreadable:
                            `--primary` is a light grey now, so the label sat at
                            roughly 1.7:1 on the white card - the same failure
                            documented for the breadcrumb crumb in CLAUDE.md.
                            The colour is not decoration here; getting the
                            template is what stops an upload failing on format.

                            All theme tokens, no hardcoded colours:
                            `--body-bg` is deliberately distinct from
                            `--card-bg`, so the panel reads as inset on a card
                            in BOTH modes, and the accent matches the button
                            rather than competing with it. */}
                        <div className="col-12 mt-3">
                          {!!selectedExcelTypeId &&
                            parseInt(selectedExcelTypeId) !== 99999 && (
                              <div
                                className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 rounded"
                                style={{
                                  backgroundColor: 'var(--body-bg)',
                                  border: '1px solid var(--rgba-primary-2)',
                                  borderLeft: '0.25rem solid var(--success)'
                                }}>
                                {/* minWidth: 0 on both the row and the text
                                    block - a flex item will not shrink below
                                    its content otherwise, so a long excel-type
                                    name would push the button off the card
                                    instead of wrapping. */}
                                <div
                                  className="d-flex align-items-center gap-2"
                                  style={{ minWidth: 0 }}>
                                  <BsFileEarmarkExcel
                                    size="1.75rem"
                                    style={{ flexShrink: 0 }}
                                  />
                                  <div style={{ minWidth: 0 }}>
                                    <div className="fw-bold text-break">
                                      Download the{' '}
                                      {fileName ? `"${fileName}" ` : ''}template
                                    </div>
                                    <div className="fs-12 text-muted">
                                      Your file must match this format exactly,
                                      or the upload will be rejected.
                                    </div>
                                  </div>
                                </div>

                                <Button
                                  type="button"
                                  variant="success"
                                  disabled={excelDownloading}
                                  onClick={handleDownloadExcel}
                                  style={{ flexShrink: 0 }}>
                                  <MdDownload className="me-1" size="1.1rem" />
                                  {excelDownloading
                                    ? 'Downloading...'
                                    : 'Download Template'}
                                </Button>
                              </div>
                            )}
                        </div>
                      </div>
                    </div>

                    <div className="col-lg-6">
                      <CustomAttachment
                        // customStyle={{ maxHeight: '100%' }}
                        multiple={false}
                        // Spreadsheet-only NARROWING of the project-wide
                        // allowlist (constants/allowedFileTypes.js). The
                        // legacy .xlt/.xlm/.xla/.xlc/.xlw and .tsv entries
                        // were dropped with it.
                        fileType={{
                          'application/vnd.ms-excel': ['.xls', '.csv'],
                          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
                            ['.xlsx'],
                          'text/csv': ['.csv']
                        }}
                        componentTextLabel="Excel File"
                        control={control}
                        aspectRatioInfo={'100/100'}
                        registerName={'files'}
                        disableClearAddBtn={isProcessing}
                        isClearDisabled
                      />
                    </div>
                  </div>

                  <div className="row">
                    {isProcessing && (
                      <div className="px-3 mt-3">
                        <ProgressBar
                          striped
                          animated
                          variant="primary"
                          now={progressPercentage}
                          label={
                            progressPercentage > 15
                              ? `${status} ${progressPercentage}%`
                              : `${progressPercentage}%`
                          }
                          style={{
                            fontSize: '1rem',
                            padding: '2px',
                            height: '1.75rem'
                          }}
                        />
                      </div>
                    )}

                    {fileError && (
                      <div className="mt-3 mb-0 fs-4 text-center text-danger">
                        <span
                          className="px-3 py-1 fs-4 text-center text-danger"
                          style={{
                            border: '1px solid red',
                            width: 'auto',
                            borderRadius: '0.625rem'
                          }}>
                          {fileError}
                        </span>
                      </div>
                    )}

                    {/* Kept apart from fileError: Clear wipes fileError, but a
                        dead connection is still dead after a Clear. */}
                    {connectionError && (
                      <div className="mt-3 mb-0 text-center text-danger">
                        <span
                          className="px-3 py-1 d-inline-block text-danger"
                          style={{
                            border: '1px solid red',
                            borderRadius: '0.625rem'
                          }}>
                          {connectionError}
                        </span>
                      </div>
                    )}

                    <div className="col-xl-12">
                      <hr />
                      <div className="d-flex justify-content-between gap-3">
                        <Button
                          type="button"
                          variant="danger"
                          onClick={handleReset}
                          disabled={isProcessing}>
                          Clear
                        </Button>

                        <div className="d-flex gap-3">
                          {/* Gone while the column table is up: its Save is
                              the next step, and uploads when it succeeds. */}
                          {!columnHeaderData && (
                            <Button
                              type="submit"
                              variant="success"
                              disabled={
                                isDisabled ||
                                isMatchingColumns ||
                                !selectedExcelTypeId ||
                                !selectedFiles?.[0]
                              }>
                              {isDisabled || isMatchingColumns
                                ? 'Processing...'
                                : 'Process'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {columnHeaderData && (
              <ColumnMapping
                key={columnHeaderKey}
                fileTypeId={selectedExcelTypeId}
                columnHeaderData={columnHeaderData}
                onSaved={handleMappingSaved}
              />
            )}

            {/* Error Log Table */}
            {errorLogId && showErrTable && (
              <div className="card">
                <div className="card-header">
                  <div className="d-flex gap-3">
                    <h4 className="card-title">Error Log</h4>

                    {errorLogId && (
                      <LoadingButton
                        text="Download"
                        onClick={handleExport}
                        isLoading={isDownloadingError}>
                        <MdDownload
                          className="p-0 font-bold fs-3"
                          size={24}
                          color="white"
                        />
                      </LoadingButton>
                    )}
                  </div>

                  <Button
                    variant="outline-danger"
                    onClick={() => {
                      setShowErrTable(false);
                      handleReset();
                    }}
                    // isLoading={excelIsLoading}
                  >
                    <MdDelete size={16} />
                  </Button>
                </div>

                <div className="card-body">
                  <Table {...(isDark && { borderless: true })} responsive hover>
                    <thead className="thead-primary">
                      <tr>
                        {headings?.map((heading, index) => (
                          <th key={index} className={heading.className}>
                            {heading.label}
                          </th>
                        ))}

                        <th className="text-center">Error Details</th>
                      </tr>
                    </thead>
                    {loadingErrorTable ? (
                      <TableLoaderSkeleton rowCount={10} />
                    ) : (
                      <tbody>
                        {errorData?.data?.data?.length === 0 ? (
                          <TableNoDataFound colSpan={headings?.length + 2} />
                        ) : (
                          errorData?.data?.data?.map((item, rowIndex) => {
                            const errors = item.errorMessage || [];
                            const rowSpan = errors.length || 1;

                            return errors.map((error, errorIndex) => (
                              <tr key={`${rowIndex}-${errorIndex}`}>
                                {errorIndex === 0 && (
                                  <>
                                    {headings?.map((heading, colIndex) => (
                                      <td
                                        key={colIndex}
                                        rowSpan={rowSpan}
                                        className={heading.className}>
                                        {item[heading.key]}
                                      </td>
                                    ))}
                                  </>
                                )}

                                {/* Error column */}
                                <td>{error}</td>
                              </tr>
                            ));
                          })
                        )}
                      </tbody>
                    )}
                  </Table>

                  {errorData?.data?.data?.length > 0 && (
                    <div className="d-flex gap-2 justify-content-end align-items-center pt-4">
                      <ReactPagination
                        currentPage={page}
                        setCurrentPage={setPage}
                        totalPages={errorData?.data?.totalPages}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </FormPermissionWrapper>
      </div>
    </Fragment>
  );
}
