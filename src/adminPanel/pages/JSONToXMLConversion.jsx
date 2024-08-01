import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import copyToClipboard from '../../flight/helpers/copyToClipboard';
import mutationToaster from '../../flight/helpers/mutationToaster';
import indigoAPI from '../helpers/IndigoApi';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import FormInputLabel from './../../common/components/FormComponents/FormInputLabel';

function JSONToXMLConversion() {
  const [isConverting, setIsConverting] = useState(false);

  // const jsonToxmlConversionSchema = yup.object().shape({
  //   Json: yup.string().test('isValidJson', 'Invalid JSON', (Json) => {

  //   })
  // });

  const {
    handleSubmit,
    control,
    reset,
    formState: { isDirty }
  } = useForm({
    Json: ''
  });

  const {
    mutate: organizationCreateMutation,
    isLoading: organizationCreateLoading
  } = useAdminPanelCreate({
    endpoint: '/api/Organization/Add',
    onSuccess: () => {
      reset();
    }
  });

  useMutation(
    (data) => (data) =>
      mutationToaster(
        indigoAPI.post('', data, {
          headers: {
            'Content-Type': 'application/json'
          }
        })
      ),
    {
      // onSuccess,
      // onError,
      // onSettled
    }
  );

  function handleFormSubmit(data) {
    JSON.stringify(data?.Json);

    const payload = data;
    console.log('payload: ', payload);
  }

  function handleFormReset() {
    reset();
  }

  return (
    <div>
      <PageTitle activeMenu="Organization" motherMenu="Configuration" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">JSON To XML Conversion</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="row gap-3 gap-lg-0 justify-content-between align-items-center">
              <div className="col-12 col-lg-5">
                <div className="form-group">
                  <div className="d-flex align-items-center gap-3">
                    <FormInputLabel
                      label={'Paste your JSON'}
                      inputName={'Json'}
                      required={true}
                    />
                    {/* <button
                      title="Reset Form"
                      disabled={!isDirty}
                      className="btn btn-warning shadow btn-xs sharp me-1"
                      type="reset"
                      onClick={handleFormReset}>
                      <i className="fa-solid fa-close"></i>
                    </button> */}
                  </div>
                  <TextAreaInputController
                    control={control}
                    name="Json"
                    rowNumber={10}
                  />
                </div>
              </div>

              <div className="col-12 col-lg-2 d-flex flex-column gap-3">
                <button
                  disabled={!isDirty}
                  className="btn btn-danger"
                  type="reset"
                  onClick={handleFormReset}>
                  Reset
                </button>

                <button
                  disabled={!isDirty}
                  className="btn btn-primary"
                  type="submit">
                  Convert
                </button>
              </div>

              <div className="col-12 col-lg-5">
                <div className="form-group">
                  <div className="d-flex gap-2 align-items-center">
                    <FormInputLabel label={'Converted XML'} />-
                    <button
                      disabled={true}
                      title="Click to copy"
                      onClick={() => copyToClipboard('value')}
                      className="btn btn-primary shadow btn-xs sharp me-1">
                      <i className="fa-solid fa-copy"></i>
                    </button>
                  </div>
                  {/* <TextAreaInputController control={control} rowNumber={7} /> */}
                  <textarea
                    className="form-control"
                    rows={10}
                    placeholder={'No Converted XML...'}
                    value={''}
                    readOnly
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default JSONToXMLConversion;
