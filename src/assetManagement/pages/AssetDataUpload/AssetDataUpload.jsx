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
import * as yup from 'yup';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useExcelDownload from '@assetManagement/hooks/use-download-excel';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import assetManagementAxiosInstance from '@assetManagement/Utils/assetManagementAxiosInstance';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import FormPermissionWrapper from '@/common/components/AuthorizationComponents/FormPermissionWrapper';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { ThemeContext } from '@/context/ThemeContext';
import { getAccessToken } from '@/utilities/localStorage';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import TableLoaderSkeleton, {
  ReactPagination
} from '@accounting/components/common/DataTable/TableHelpers';
import LoadingButton from '@accounting/components/common/LoadingButton';
import TableNoDataFound from '@accounting/components/common/TableNoDataFound';
import useUploadSocket from '@accounting/hooks/useSocket';
import { notifyError } from '@accounting/utils/customToast';
import { toPositiveIntOrNull } from '@accounting/utils/other-text';
import CustomAttachment from '@requisition/components/custom/CustomAttachment';

// --- local ---
import AssetColumnMapping from './components/AssetColumnMapping';

const { MOTHER_MENU, ACTIVE_MENU } = BREADCRUMB_TEXT.assetDataUpload;

export default function AssetDataUpload() {
  const {
    handleSubmit,
    control,
    reset,
    getValues,
    setValue,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      yup.object().shape({
        excelTypeId: yup.number().required('Excel Type is required.'),
        files: yup.mixed().required('File is required.')
      })
    ),
    defaultValues: {
      excelTypeId: null,
      files: null
    }
  });

  const selectedExcelTypeId = useWatch({ control, name: 'excelTypeId' });
  const selectedFiles = useWatch({ control, name: 'files' });

  const [columnHeaderData, setColumnHeaderData] = useState(null);
  const [columnHeaderKey, setColumnHeaderKey] = useState(0);
  const [isMappingSaved, setIsMappingSaved] = useState(false);

  useEffect(() => {
    setIsMappingSaved(false);
    setColumnHeaderData(null);
    setShowErrTable(false);
    setFileError(null);
  }, [selectedFiles, selectedExcelTypeId]);

  useEffect(() => {
    setValue('files', null);
  }, [selectedExcelTypeId]);

  const handleMappingSaved = () => {
    setColumnHeaderData(null);
    setIsMappingSaved(true);
  };

  const { mutate: fetchColumnHeader, isLoading: isMatchingColumns } = usePost(
    `${API.ASSET_DATA_UPLOAD_COLUMN_HEADER}?fileId=${selectedExcelTypeId}`,
    (_message, data) => {
      setColumnHeaderData(data);
      setColumnHeaderKey((k) => k + 1);
    },
    undefined,
    true
  );

  const handleMatchColumns = () => {
    const file = getValues('files')?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('formFile', file);
    fetchColumnHeader(formData);
  };

  const { data: { data: excelTypes = [] } = {} } = useGET(
    API.ASSET_DATA_UPLOAD_DROPDOWN
  );

  const { downloadExcel, isLoading: excelDownloading } = useExcelDownload();

  const fileName = excelTypes?.find(
    (type) => type?.id === selectedExcelTypeId
  )?.name;

  const handleDownloadExcel = () =>
    downloadExcel(
      `${API.ASSET_DATA_UPLOAD_TEMPLATE}?fileId=${selectedExcelTypeId}`,
      {},
      `${fileName}-file-format`
    );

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

  const [fileError, setFileError] = useState(null);

  const handleReset = () => {
    reset();
    setFileError(null);
    setColumnHeaderData(null);
    endUpload();
  };

  const sessionId = useMemo(() => `session-${Date.now()}`, []);

  const handleUploadError = (error) => {
    endUpload();
    notifyError(error?.response?.data?.message || 'Error occurred');
  };

  const { mutate: fileUploadMutation } = usePost(
    `${API.ASSET_DATA_UPLOAD_FILE}?fieldType=${selectedExcelTypeId}&sessionId=${sessionId}`,
    () => {},
    handleUploadError
  );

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

  const progressPercentage = toPositiveIntOrNull(progress);

  const [page, setPage] = useState(1);
  const [showErrTable, setShowErrTable] = useState(true);

  useEffect(() => {
    if (isFailed) return;
    if (!isCompleted) return;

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

  const { data: errorData, isLoading: loadingErrorTable } = useGET(
    `${API.ERROR_LOG}/${errorLogId}?PageNumber=${page}`,
    null,
    !!errorLogId
  );

  const onSubmit = (data) => {
    if (isUploadingRef.current) return;

    const file = data?.files?.[0];
    if (!file) return;

    beginUpload();
    setFileError(null);

    const formData = new FormData();
    formData.append('file', file);

    resetProgress();
    setPage(1);
    setShowErrTable(true);

    fileUploadMutation(formData);
  };

  const headings = [
    {
      key: 'rowNumber',
      label: 'Row Number',
      className: 'text-center'
    }
  ];

  const isProcessing =
    !isCompleted &&
    !isFailed &&
    !connectionError &&
    progressPercentage > 0 &&
    progressPercentage < 100;

  const isDisabled = isUploading || isProcessing;

  const [isDownloadingError, setIsDownloadingError] = useState(false);

  const handleExport = async () => {
    if (!errorLogId) return;

    setIsDownloadingError(true);
    try {
      const response = await assetManagementAxiosInstance.get(
        `${API.ERROR_LOG}/${errorLogId}/Download`,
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
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        pageContent={ACTIVE_MENU}
      />
      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AccountingComponentCode?.Add}
          isUpdating={false}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">{ACTIVE_MENU}</h4>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit(onSubmit)}>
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

                        <div className="col-12 mt-3">
                          {!!selectedExcelTypeId && (
                            <div
                              className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 rounded"
                              style={{
                                backgroundColor: 'var(--body-bg)',
                                border: '1px solid var(--rgba-primary-2)',
                                borderLeft: '0.25rem solid var(--success)'
                              }}>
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
                        multiple={false}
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
                          <Button
                            type="button"
                            variant="primary"
                            onClick={handleMatchColumns}
                            disabled={
                              isDisabled ||
                              isMatchingColumns ||
                              isMappingSaved ||
                              !selectedExcelTypeId ||
                              !selectedFiles?.[0]
                            }>
                            {isMatchingColumns ? 'Matching...' : 'Match Column'}
                          </Button>

                          <Button
                            type="submit"
                            variant="success"
                            disabled={isDisabled || !isMappingSaved}>
                            {isDisabled ? 'Processing...' : 'Process'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {columnHeaderData && (
              <AssetColumnMapping
                key={columnHeaderKey}
                fileTypeId={selectedExcelTypeId}
                columnHeaderData={columnHeaderData}
                onSaved={handleMappingSaved}
              />
            )}

            {errorLogId && showErrTable && (
              <div className="card">
                <div className="card-header">
                  <div className="d-flex gap-3">
                    <h4 className="card-title">Error Log</h4>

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
                  </div>

                  <Button
                    variant="outline-danger"
                    onClick={() => {
                      setShowErrTable(false);
                      handleReset();
                    }}>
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
                            const rowErrors = item.errorMessage || [];
                            const rowSpan = rowErrors.length || 1;

                            return rowErrors.map((error, errorIndex) => (
                              <tr key={`${rowIndex}-${errorIndex}`}>
                                {errorIndex === 0 &&
                                  headings?.map((heading, colIndex) => (
                                    <td
                                      key={colIndex}
                                      rowSpan={rowSpan}
                                      className={heading.className}>
                                      {item[heading.key]}
                                    </td>
                                  ))}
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
