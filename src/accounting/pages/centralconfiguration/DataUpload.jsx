import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { BsFileEarmarkExcel } from 'react-icons/bs';
import Select from 'react-select';
import * as XLSX from 'xlsx';
import * as yup from 'yup';
import FormPermissionWrapper from '../../../common/components/AuthorizationComponents/FormPermissionWrapper';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import AccPageTitle from '../../components/common/AccPageTitle';
import { notifySuccess } from '@accounting/utils/customToast';
import CustomAttachment from '../../../requisition/components/custom/CustomAttachment';
import errorMessageHandler from '../../hooks/errorMessageHandler';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

export default function DataUpload() {
  const [fileError, setFileError] = useState(null);
  const [isPreparing, setIsPreparing] = useState(false);

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty }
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

  const { data: { data: excelTypes = [] } = {} } = useGET(
    'api/DataUpload/GetDropdownForExcel'
  );

  const { data: { data: selectedExcelColumnHeader } = {} } = useGET(
    'api/DataUpload/GetColumnHeader',
    { fileId: selectedExcelTypeId },
    !!selectedExcelTypeId
  );

  const checkColumns = (headers) => {
    const stringFormatter = (string = '') =>
      string?.toLowerCase()?.replace(/[^a-z0-1]/g, '');

    const minifiedLocalExcelColumnHeader = headers?.map((header, i) => ({
      order: i + 1,
      name: stringFormatter(header)
    }));

    const minifiedApiExcelColumnHeader = selectedExcelColumnHeader?.map(
      (col) => ({
        ...col,
        name: stringFormatter(col?.name)
      })
    );

    const isValid = minifiedApiExcelColumnHeader?.every((col, index) => {
      return (
        col?.name === minifiedLocalExcelColumnHeader?.[index]?.name &&
        col?.order === minifiedLocalExcelColumnHeader?.[index]?.order
      );
    });

    return isValid;
  };

  function onSuccess(message) {
    notifySuccess(message || 'Operation Successfully Done!');
    reset();
  }

  const { downloadExcel, isLoading: excelDownloading } = useExcelDownload();

  const downloadUrl = `api/DataUpload/ExcelFormatDownload?fileId=${selectedExcelTypeId}`;

  const fileName = excelTypes?.find(
    (type) => type?.id === selectedExcelTypeId
  )?.name;

  const handleDownloadExcel = () =>
    downloadExcel(downloadUrl, {}, `${fileName}-file-format`);

  const { mutate: dataUploadMutation, isLoading: dataUploadLoading } = usePost(
    `api/DataUpload/UploadExcelFile?fieldType=${selectedExcelTypeId}`,
    onSuccess,
    errorMessageHandler,
    true
  );

  function onSubmit(data) {
    const file = data?.files?.[0];
    if (file) setIsPreparing(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const sheetData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

      const headerRow = sheetData[0];
      const isValid = checkColumns(headerRow);
      setIsPreparing(false);

      if (isValid) {
        setFileError(null);
        dataUploadMutation({ formFile: file });
      } else {
        setFileError(
          'Invalid column structure. please check your local file column header with provided one.'
        );
      }
    };
    reader.readAsArrayBuffer(file);
  }

  const handleReset = () => {
    reset();
    setFileError(null);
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
                {dataUploadLoading && (
                  <div className="d-flex justify-content-center align-items-center gap-2 mb-3">
                    <Spinner
                      animation="border"
                      className="text-primary"
                      role="output">
                      <span className="visually-hidden">Loading...</span>
                    </Spinner>

                    <h4 className="mb-0">Your data is uploading...</h4>
                  </div>
                )}
                {isPreparing && (
                  <div className="d-flex justify-content-center align-items-center gap-2 mb-3">
                    <Spinner
                      animation="border"
                      className="text-primary"
                      role="output">
                      <span className="visually-hidden">Preparing...</span>
                    </Spinner>

                    <h4 className="mb-0">Preparing to upload...</h4>
                  </div>
                )}
                <div className="form-validation">
                  <form
                    encType="multipart/form-data"
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div className="row" style={{ minHeight: '270px' }}>
                      <div className="col-6">
                        <div className="row flex-column align-items-end justify-content-between">
                          <div className="form-group mb-2 col-12">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-excelTypeId">
                              Select Excel Type
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-12">
                              <Controller
                                control={control}
                                name="excelTypeId"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedDataType = excelTypes?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-excelTypeId"
                                      options={excelTypes}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedDataType ?? null}
                                      classNamePrefix="select"
                                      placeholder="-- Select a excel type --"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.excelTypeId?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="col-12 mt-3">
                            {!!selectedExcelTypeId && (
                              <button
                                type="button"
                                disabled={excelDownloading}
                                onClick={handleDownloadExcel}
                                className="text-decoration-underline text-primary px-3 py-2 rounded">
                                <BsFileEarmarkExcel /> Download this [{fileName}
                                ]excel file to get the correct file format
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-6 h-75">
                        <CustomAttachment
                          customStyle={{ maxHeight: '250px'}}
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
                        />
                      </div>
                    </div>

                    <div className="row">
                      <p className="mt-3 mb-0 fs-4 text-center text-danger">
                        {fileError}
                      </p>

                      <div className="col-xl-12">
                        <hr />
                        <div className="d-flex justify-content-end gap-3">
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={handleReset}
                            disabled={!isDirty || dataUploadLoading}>
                            Reset
                          </button>

                          <button
                            type="submit"
                            className="btn btn-success"
                            disabled={!isDirty || dataUploadLoading}>
                            {dataUploadLoading ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
      </div>
    </Fragment>
  );
}

