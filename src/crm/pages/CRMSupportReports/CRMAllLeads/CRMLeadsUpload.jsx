import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { crmExcelExporter } from '../../../utilities/helper/crmExcelExporter';
import { crmExcelResponseExporter } from '../../../utilities/helper/crmExcelResponseExporter';

const CRMLeadsUpload = () => {
  // upload schema
  const schema = yup.object().shape({
    file: yup
      .mixed()
      .required('Please upload a file')
      .test('fileType', 'Only XLSX and XLS are allowed', (value) =>
        [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // XLSX
          'application/vnd.ms-excel' // XLS
        ].includes(value[0]?.type)
      )
  });

  // form initalize
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = (data) => {
    if (data.file.length > 0) {
      // uploadLeadsMutate({ file: data?.file[0] });
      crmExcelResponseExporter({
        apiEndoint: '/api/Lead/UploadLeads',
        fileName: 'leadsUploadErrors',
        payload: { file: data?.file[0] },
        reset: reset
      });
    }
  };

  return (
    <>
      <PageTitle
        activeMenu="Leads Upload"
        motherMenu="All Leads"
        isBack={true}
      />

      <PermissionWrapper componentCode={CrmComponentCode?.UploadLead}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Leads Upload Here</h4>
            <button
              className="btn btn-info"
              onClick={() =>
                crmExcelExporter({
                  apiEndoint: '/api/Lead/DowloadFormat',
                  fileName: 'leadsFileUploadFormat'
                })
              }>
              Format Download
            </button>
          </div>
          <div className="card-body">
            <form
              className="row align-items-end gap-2"
              onSubmit={handleSubmit(onSubmit)}>
              <div className="col-xl-6 row gap-2">
                <div className="col-xl-12">
                  <div className="form-group">
                    <label htmlFor="leadsUpload">
                      Select File <span className="text-danger">&nbsp;*</span>
                    </label>
                    <input
                      type="file"
                      className="form-control"
                      id="leadsUpload"
                      {...register('file')}
                    />
                    {errors && (
                      <p className="text-danger m-0">{errors.file?.message}</p>
                    )}
                  </div>
                </div>
                <div className="col-xl-12">
                  <div className="d-flex gap-2 align-items-center">
                    <button type="submit" className="btn btn-primary">
                      Upload
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => reset()}>
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default CRMLeadsUpload;
