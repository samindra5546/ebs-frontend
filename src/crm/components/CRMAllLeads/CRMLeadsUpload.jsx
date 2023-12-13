import React from 'react';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import useCrmCreate from '../../hooks/useCrmCreate';
import { useMutation, useQuery } from '@tanstack/react-query';
import crmAPI from '../../utilities/crmAPI';
import { crmExcelExporter } from '../../utilities/helper/crmExcelExporter';
import FileSaver from 'file-saver';
import { crmExcelResponseExporter } from '../../utilities/helper/crmExcelResponseExporter';

const CRMLeadsUpload = () => {
  const { mutate: dowloadFormatMutate, isLoading: dowloadFormatLoading } =
    useMutation(() => crmAPI.get('/api/Lead/DowloadFormat'), {
      onSuccess: (response) => {
        console.log(response);
      }
    });

  // POST mutate
  const { mutate: uploadLeadsMutate, isLoading: uploadLeadsLoading } =
    useCrmCreate({
      endpoint: '/api/Lead/UploadLeads',
      isMultiPart: true,
      onSuccess: (data) => {
        console.log(data.data);

        var file = new File([data.data], 'leads.xlsx', {
          type: 'Content-Type'
        });
        FileSaver.saveAs(file);
        // reset();
      }
    });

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
        payload: { file: data?.file[0] }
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
            }
            disabled={dowloadFormatLoading}>
            {dowloadFormatLoading ? 'Format Downloading...' : 'Format Download'}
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
                    {uploadLeadsLoading ? 'Uploading...' : 'Upload'}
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
    </>
  );
};

export default CRMLeadsUpload;
