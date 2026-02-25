import { useMutation } from '@tanstack/react-query';
import React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import copyToClipboard from '../../flight/helpers/copyToClipboard';
import mutationToaster from '../../flight/helpers/mutationToaster';
import indigoAPI from '../helpers/IndigoApi';
import FormInputLabel from './../../common/components/FormComponents/FormInputLabel';

function JSONToXMLConversion() {
  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { isDirty }
  } = useForm({
    defaultValues: {
      Json: '',
      convertedValue: ''
    }
  });

  const convertedValue = useWatch({ control, name: 'convertedValue' });

  const { mutateAsync: JsonToXmlMutationAsync, isLoading } = useMutation(
    (data) =>
      mutationToaster(
        indigoAPI.post('/api/Converter/JsonToXML', data, {
          headers: {
            'Content-Type': 'application/json'
          }
        })
      ),
    {
      onSuccess: ({ data }) => {
        const XMLString = data?.Data;

        const PADDING = '    ';
        let formatted = '';
        let indent = '';

        XMLString.split(/>\s*</).forEach((node) => {
          if (node.match(/^\/\w/)) {
            indent = indent.substring(PADDING.length);
          }

          formatted += indent + '<' + node + '>\n';
          if (node.match(/^<?\w[^>]*[^/]$/)) {
            indent += PADDING;
          }
        });

        const formattedXML = formatted.trim();

        setValue(
          'convertedValue',
          formattedXML.substring(1, formattedXML.length - 1)
        );
      },
      onError: (error) => {
        notifyError(error?.message);
      }
    }
  );

  async function handleFormSubmit(data) {
    const inputJson = data?.Json;
    setValue('convertedValue', '');

    try {
      JSON.parse(inputJson);
      const payload = { Json: inputJson };

      JsonToXmlMutationAsync(payload);
    } catch (error) {
      notifyError('invalid json data, please check again.');
    }
  }

  function handleFormReset() {
    reset();
  }

  return (
    <div>
      <PageTitle activeMenu="Organization" motherMenu="Configuration" />
      <PermissionWrapper componentCode={AdminComponentCode.View}>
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
                    className="btn btn-success"
                    type="submit">
                    {isLoading ? 'Converting...' : 'Convert'}
                  </button>
                </div>

                <div className="col-12 col-lg-5">
                  <div className="form-group">
                    <div className="d-flex gap-2 align-items-center">
                      <FormInputLabel label={'Converted XML'} />-
                      <button
                        type="button"
                        disabled={!convertedValue}
                        title="Click to copy"
                        onClick={() => copyToClipboard(convertedValue)}
                        className="btn btn-success shadow btn-xs sharp me-1">
                        <i className="fa-solid fa-copy"></i>
                      </button>
                    </div>

                    <textarea
                      value={convertedValue}
                      className="form-control"
                      rows={10}
                      placeholder={'No Converted XML...'}
                      readOnly
                    />
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
}

export default JSONToXMLConversion;
