import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useContext, useEffect, useMemo, useState } from 'react';
import { ProgressBar, Button, Table } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import { BsFileEarmarkExcel } from 'react-icons/bs';

import FormPermissionWrapper from '../../../common/components/AuthorizationComponents/FormPermissionWrapper';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import CustomAttachment from '../../../requisition/components/custom/CustomAttachment';
import useExcelDownload from '../../hooks/use-download-excel';

import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

import AccPageTitle from '../../components/common/AccPageTitle';
import { getAccessToken } from '../../../utilities/localStorage';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import CommonInputFields from '../../components/common/CommonInputFields';
import { toPositiveIntOrNull } from '../../utils/other-text';
import Swal from 'sweetalert2';

import * as XLSX from 'xlsx';
import * as yup from 'yup';
import ReactPagination from '../../../flight/components/SharedLayouts/ReactPagination';
import { ThemeContext } from '../../../context/ThemeContext';
import Select from 'react-select';
import TableLoaderSkeleton from '../../../shared/components/table/TableLoaderSkeleton';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import LoadingButton from '../../components/common/LoadingButton';
import { MdDelete, MdDownload } from 'react-icons/md';

import useUploadSocket from '../../hooks/useSocket';
// import useUploadSocket_ from '../../hooks/useSocket_plainWS';

export default function DataUpload() {
  const {
    handleSubmit,
    control,
    reset,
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

  const { data: { data: selectedExcelColumnHeader } = {} } = useGET(
    'api/DataUpload/GetColumnHeader',
    { fileId: selectedExcelTypeId },
    !!selectedExcelTypeId && parseInt(selectedExcelTypeId) !== 99999
  );

  const checkColumns = (header) => {
    if (!Array.isArray(selectedExcelColumnHeader) || !Array.isArray(header)) {
      return false;
    }

    if (selectedExcelColumnHeader.length !== header.length) {
      return false;
    }

    const isValid = selectedExcelColumnHeader?.every((col, index) => {
      return col?.name?.toLowerCase() === header?.[index]?.toLowerCase();
    });
    return isValid;
  };

  const { downloadExcel, isLoading: excelDownloading } = useExcelDownload();

  const downloadUrl = `api/DataUpload/ExcelFormatDownload?fileId=${selectedExcelTypeId}`;

  const fileName = excelTypes?.find(
    (type) => type?.id === selectedExcelTypeId
  )?.name;

  const handleDownloadExcel = () =>
    downloadExcel(downloadUrl, {}, `${fileName}-file-format`);

  const handleReset = () => {
    reset();
    setFileError(null);
  };

  const successCallback = (data) => console.log(`Response: ${data}`);

  const sessionId = useMemo(() => `session-${Date.now()}`, []);
  const fileUploadUrl = `api/DataUpload/UploadExcelFile?fieldType=${parseInt(selectedExcelTypeId) === 99999 ? 8 : selectedExcelTypeId}&sessionId=${sessionId}`;

  // here the call back will always be success the real error will be inside the socket response
  const { mutate: fileUploadMutation } = usePost(
    fileUploadUrl,
    successCallback
  );

  const [fileError, setFileError] = useState(null);

  // const [startConnection, setStartConnection] = useState(false);
  const accessToken = getAccessToken();

  const { progress, status, isCompleted, isFailed, errorLogId, socketMessage } =
    useUploadSocket(sessionId, accessToken, true);

  // const { progress, status, isCompleted, isFailed, errorLogId } =
  //   useUploadSocket_(sessionId, accessToken, true);
  // useUploadSocket_(sessionId, accessToken, startConnection);

  const progressPercentage = toPositiveIntOrNull(progress);

  useEffect(() => {
    if (isFailed) return;

    if (isCompleted && !errorLogId) {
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

  const onSubmit = (data) => {
    const file = data?.files?.[0];

    if (!file) return;

    // Read File
    const reader = new FileReader();
    reader.onload = async (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const sheetData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

      // Match Heading
      const headerRow = sheetData[0];
      const isValid =
        checkColumns(headerRow) || parseInt(selectedExcelTypeId) === 99999;

      if (isValid) {
        setFileError(null);

        const formData = new FormData();
        formData.append('file', file);

        // setStartConnection(true);

        fileUploadMutation(formData);
      } else {
        setFileError(
          'Invalid column structure. please check your local file column header with provided one.'
        );
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const headings = [
    {
      key: 'rowNumber',
      label: 'Row Number',
      className: 'text-center'
    }
  ];

  const isDisabled = progressPercentage > 0 && progressPercentage < 100;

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
                          {!!selectedExcelTypeId &&
                            parseInt(selectedExcelTypeId) !== 99999 && (
                              <button
                                type="button"
                                disabled={excelDownloading}
                                onClick={handleDownloadExcel}
                                className="text-decoration-underline text-primary px-3 py-2 rounded">
                                <BsFileEarmarkExcel /> Download this [{fileName}
                                ] excel file to get the correct file format
                              </button>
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
                        disableClearAddBtn={
                          progressPercentage > 0 && progressPercentage < 100
                        }
                        isClearDisabled
                      />
                    </div>
                  </div>

                  <div className="row">
                    {progressPercentage > 0 && progressPercentage < 100 && (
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

                    <div className="col-xl-12">
                      <hr />
                      <div className="d-flex justify-content-end gap-3">
                        <Button
                          type="button"
                          variant="danger"
                          onClick={handleReset}
                          disabled={isDisabled}>
                          Clear
                        </Button>

                        <Button
                          type="submit"
                          variant="success"
                          disabled={isDisabled}>
                          {isDisabled ? 'Uploading...' : 'Upload'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>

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
