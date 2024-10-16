import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { BsFileEarmarkExcel } from 'react-icons/bs';
import Select from 'react-select';
import * as yup from 'yup';
import FormPermissionWrapper from '../../../common/components/AuthorizationComponents/FormPermissionWrapper';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CustomAttachment from '../../../requisition/components/custom/CustomAttachment';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const expectedExcelType =  ["Name", "Email", "Phone", "Address"];

const dataTypes = [
  { id: 1, name: 'Customer' },
  { id: 2, name: 'Supplier' },
  { id: 3, name: 'Vendor' }
];

export default function DataUpload() {
  const [selectedFileFormat, setSelectedFileFormat] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET("api/DataUpload/GetDropdownForExcel");

  console.log('data: ', data);
  

  const {
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(yup.object().shape({})),
    defaultValues: {
      dataTypeId: null
    }
  });

  function onSubmit(data) {
    console.log(data);
  }

  function handleReset() {
    reset();
    setSelectedFileFormat(null);
  }

  return (
    <Fragment>
      <PageTitle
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
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div className="row">
                      <div className="col-6">
                        <div className="row flex-column align-items-end justify-content-between">
                          <div className="form-group mb-2 col-12">
                            <label
                              className="col-lg-12 col-form-label"
                              htmlFor="val-dataTypeId">
                              Select Data Type
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-12">
                              <Controller
                                control={control}
                                name="dataTypeId"
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedDataType = dataTypes?.find(
                                    (e) => value === e?.id
                                  );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId="val-dataTypeId"
                                      options={dataTypes}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => {
                                        onChange(e.id);
                                        setSelectedFileFormat(e?.id);
                                      }}
                                      value={selectedDataType ?? null}
                                      classNamePrefix="select"
                                      placeholder="-- Select a data type --"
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
                                  {errors.dataTypeId?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="col-12 mt-3">
                            {selectedFileFormat && (
                              <a
                                href="/"
                                className="text-decoration-underline text-primary">
                                <BsFileEarmarkExcel /> Download this excel file
                                to get the correct file format
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-6">
                        <CustomAttachment
                          multiple={false}
                          fileType={{
                            'application/vnd.ms-excel': [
                              '.xls',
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
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div>
                        <hr />
                      </div>

                      <div className="col-xl-12">
                        <div className="d-flex justify-content-end gap-3 mt-4">
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={handleReset}
                            disabled={!isDirty}>
                            Reset
                          </button>

                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={!isDirty}>
                            Save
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

        {/* <PermissionWrapper componentCode={AccountingComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body">

                ff
              </div>
            </div>
          </div>
        </PermissionWrapper> */}
      </div>
    </Fragment>
  );
}

