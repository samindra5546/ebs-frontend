// --- third-party packages ---
import { Fragment, useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';

// --- @revenue module ---
import { API } from '@revenue/api/endPoint';
import useGET from '@revenue/hooks/use-get.hook';
import usePost from '@revenue/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@revenue/Utils/breadcrumbText';

// --- other modules ---
import FormPermissionWrapper from '@/common/components/AuthorizationComponents/FormPermissionWrapper';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CustomAttachment from '@requisition/components/custom/CustomAttachment';

// --- local ---
import RevenueColumnMappingTable from './components/RevenueColumnMappingTable';

const { TITLE_TEXT, COLUMN_MAPPING_TITLE_TEXT } = BREADCRUMB_TEXT.columnMapping;

const schema = yup.object().shape({
  excelTypeId: yup.number().required('Excel Type is required.'),
  files: yup.mixed().required('File is required.')
});

export default function RevenueColumnMapping() {
  const {
    control,
    reset,
    getValues,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues: { excelTypeId: null, files: null }
  });

  const selectedExcelTypeId = useWatch({ control, name: 'excelTypeId' });
  const selectedFiles = useWatch({ control, name: 'files' });

  // NOTE the id starts at 0 (CAPPING), so "is a type picked" is a null check,
  // never a truthiness one.
  const hasExcelType = selectedExcelTypeId != null;

  const { data: { data: excelTypes = [] } = {} } = useGET(
    API.EXCEL_TYPES,
    null,
    true
  );

  // The file's columns against the system's, as the server matched them. `key`
  // remounts the table so a fresh response replaces earlier selections.
  const [columnHeaderData, setColumnHeaderData] = useState(null);
  const [columnHeaderKey, setColumnHeaderKey] = useState(0);

  // The file is sent only to be matched; nothing is imported from it.
  const { mutate: fetchColumnHeader, isLoading: isMatchingColumns } = usePost(
    `${API.COLUMN_HEADER}?fileId=${selectedExcelTypeId}`,
    (_message, data) => {
      setColumnHeaderData(data);
      setColumnHeaderKey((k) => k + 1);
    },
    undefined,
    true
  );

  // A different type or file invalidates the table on screen: it describes the
  // previous one.
  useEffect(() => {
    setColumnHeaderData(null);
  }, [selectedExcelTypeId, selectedFiles]);

  const handleMatchColumns = () => {
    const file = getValues('files')?.[0];
    if (!hasExcelType || !file) return;

    const formData = new FormData();
    formData.append('formFile', file);
    fetchColumnHeader(formData);
  };

  const handleReset = () => {
    reset();
    setColumnHeaderData(null);
  };

  // Saving ends the flow: there is no upload after it on this page.
  const handleMappingSaved = () => setColumnHeaderData(null);

  return (
    <Fragment>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={COLUMN_MAPPING_TITLE_TEXT}
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AccountingComponentCode?.Add}
          isUpdating={false}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">{COLUMN_MAPPING_TITLE_TEXT}</h4>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-lg-6">
                    <CommonInputFields
                      label="Select Excel Type"
                      name="excelTypeId"
                      placeholder="-- Select a excel type --"
                      type="searchableDropdown"
                      control={control}
                      options={excelTypes}
                      errors={errors}
                      floatingLabel
                      required
                      isClearable
                    />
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
                      isClearDisabled
                    />
                  </div>
                </div>

                <hr />
                <div className="d-flex justify-content-between gap-3">
                  <Button type="button" variant="danger" onClick={handleReset}>
                    Clear
                  </Button>

                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleMatchColumns}
                    disabled={
                      isMatchingColumns || !hasExcelType || !selectedFiles?.[0]
                    }>
                    {isMatchingColumns ? 'Matching...' : 'Match Column'}
                  </Button>
                </div>
              </div>
            </div>

            {columnHeaderData && (
              <RevenueColumnMappingTable
                key={columnHeaderKey}
                fileTypeId={selectedExcelTypeId}
                columnHeaderData={columnHeaderData}
                onSaved={handleMappingSaved}
              />
            )}
          </div>
        </FormPermissionWrapper>
      </div>
    </Fragment>
  );
}
