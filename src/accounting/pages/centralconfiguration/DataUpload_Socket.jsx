import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useContext, useMemo, useState } from 'react';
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
import useUploadSocket from '../../hooks/useSocket';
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
    {
      name: 'Any',
      id: 99999
    },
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

  const onSuccess = (message) => {
    console.log(message);
    Swal.fire({
      text: 'File upload successful!',
      icon: 'success'
    });
    handleReset();
    setShowErrTable(false);
  };

  const sessionId = useMemo(() => `session-${Date.now()}`, []);
  const fileUploadUrl = `api/DataUpload/UploadExcelFile?fieldType=${parseInt(selectedExcelTypeId) === 99999 ? 8 : selectedExcelTypeId}&sessionId=${sessionId}`;
  const { mutateAsync: fileUploadMutation } = usePost(fileUploadUrl, onSuccess);

  const [fileError, setFileError] = useState(null);
  const [startConnection, setStartConnection] = useState(false);
  const accessToken = getAccessToken();

  const { progress, status, isCompleted, isFailed, errorLogId } =
    useUploadSocket(sessionId, accessToken, startConnection);
  const progressPercentage = toPositiveIntOrNull(progress);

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

        try {
          setStartConnection(true);
          await fileUploadMutation(formData);
        } catch (error) {
          setShowErrTable(true);
          setFileError(`${file?.name ?? ''} Upload failed`);
        }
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

  const shouldDisable = () => {
    if (!progressPercentage) return false;
    if (progressPercentage < 100) return true;
    return !isFailed;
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
                        fileType={{
                          'application/vnd.ms-excel': [
                            '.xls',
                            '.xlsx',
                            '.xlt',
                            '.xlm',
                            '.xla',
                            '.xlc',
                            '.xlw'
                          ],
                          'text/csv': ['.csv', '.tsv']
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
                          label={`${status} ${progressPercentage}%`}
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
                          disabled={shouldDisable()}>
                          Clear
                        </Button>

                        <Button
                          type="submit"
                          variant="success"
                          disabled={shouldDisable()}>
                          {progressPercentage > 0 && progressPercentage < 100
                            ? 'Uploading...'
                            : 'Upload'}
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
                  <h4 className="card-title">Error Log</h4>
                  <button
                    className="btn btn-danger shadow btn-xs sharp"
                    onClick={() => {
                      setShowErrTable(false);
                      handleReset();
                    }}>
                    <i className="fa fa-trash"></i>
                  </button>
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

const errorData2 = {
  totalRecords: 2,
  currentPageNumber: 1,
  pageSize: 1,
  totalPages: 2,
  hasNextPage: true,
  hasPreviousPage: false,
  data: [
    {
      id: 0,
      rowNumber: 2,
      errorMessage: [
        'Row 2: 11102011:  Account already exists for branch Kolkata'
      ],
      rowValue: {
        RowNumber: 2,
        AccountNo: '11102011',
        AccName: 'BRAC Bank PLC-1528205127721000',
        AccParent: '11102',
        AccTypeId: '1',
        IsReconGL: '',
        ReconGLFor: ''
      }
    },
    {
      id: 0,
      rowNumber: 3,
      errorMessage: [
        'Row 3: 11102012:  Account already exists for branch Khulna'
      ],
      rowValue: {
        RowNumber: 3,
        AccountNo: '11102012',
        AccName: 'BRAC Bank PLC-1528205127721000',
        AccParent: '11102',
        AccTypeId: '1',
        IsReconGL: '',
        ReconGLFor: ''
      }
    },
    {
      id: 0,
      rowNumber: 8,
      errorMessage: [
        'Row 8: 11102017 Account already exists for consolidate branch Consolidate!',
        '11102017:  Account already exists for branch Delhi'
      ],
      rowValue: {
        RowNumber: 8,
        AccountNo: '11102017',
        AccName: 'BRAC Bank PLC-1528205127721000',
        AccParent: '11102',
        AccTypeId: '1',
        IsReconGL: '',
        ReconGLFor: ''
      }
    },

    {
      id: 0,
      rowNumber: 21,
      errorMessage: [
        'Row 21: 11102030 Account already exists for consolidate branch Consolidate!',
        '11102030:  Account already exists for branch Delhi'
      ],
      rowValue: {
        RowNumber: 21,
        AccountNo: '11102030',
        AccName: 'BRAC Bank PLC-1528205127721000',
        AccParent: '11102',
        AccTypeId: '1',
        IsReconGL: '',
        ReconGLFor: ''
      }
    },

    {
      id: 0,
      rowNumber: 1282,
      errorMessage: [
        'Row 1282: 11103294 Account already exists for consolidate branch Consolidate!',
        '11103294:  Account already exists for branch Delhi'
      ],
      rowValue: {
        RowNumber: 1282,
        AccountNo: '11103294',
        AccName: 'Cash at MFS 294',
        AccParent: '11103',
        AccTypeId: '1',
        IsReconGL: '',
        ReconGLFor: ''
      }
    },

    {
      id: 0,
      rowNumber: 1829,
      errorMessage: [
        'Row 1829: 11103841 Account already exists for consolidate branch Consolidate!',
        '11103841:  Account already exists for branch Delhi'
      ],
      rowValue: {
        RowNumber: 1829,
        AccountNo: '11103841',
        AccName: 'Cash at MFS 841',
        AccParent: '11103',
        AccTypeId: '1',
        IsReconGL: '',
        ReconGLFor: ''
      }
    }
  ]
};

