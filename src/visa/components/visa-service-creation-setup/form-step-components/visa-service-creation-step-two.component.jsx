import React, { useEffect, useState } from 'react';
import MyJoditEditor from '../../../../tour/components/hook-form-components/MyJoditEditor';
import FormLabel from '../../../../tour/components/common/FormLabel';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { stepTwoSchema } from './step-two-form-options';
import { useVisaPost, useVisaPut } from '../../../visa-api/visaQueryClient';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

export const VisaServiceCreationStepTwo = ({
  formData,
  setFormData,
  state,
  prevStep = () => {}
}) => {
  const [updatedServiceId, setUpdatedServiceId] = useState(null);
  const [loading, setLoaading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: formData,
    mode: 'all',
    resolver: yupResolver(stepTwoSchema)
  });

  //save visa service mutate
  const {
    mutate: coutryWiseVisaPostMutate,
    isLoading: coutryWiseVisaPostLoading
  } = useVisaPost(`/countryWiseVisaService`, {
    onSuccess: (response) => {
      navigate('/country-visa-service', {
        state: {
          inheritFromId: response?.data?.data
        }
      });
      prevStep();
    }
  });

  // update visa service mutate
  const {
    mutate: coutryWiseVisaUpdateMutate,
    isLoading: coutryWiseVisaUpdateLoading
  } = useVisaPut(`/countryWiseVisaService/${updatedServiceId}`, {
    onSuccess: (response) => {}
  });

  const onSubmit = (data) => {
    const dataObj = { ...formData, ...data };

    const { inheritFrom, ...newObj } = dataObj;

    !state
      ? !coutryWiseVisaPostLoading && coutryWiseVisaPostMutate(newObj)
      : !coutryWiseVisaUpdateLoading && coutryWiseVisaUpdateMutate(newObj);
  };

  useEffect(() => {
    setUpdatedServiceId(state?.inheritFromId);
  }, []);

  const [cpEditorData, setCpEditorData] = useState('');

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Visa Guidelines</h4>
      </div>
      <form onSubmit={handleSubmit((data) => onSubmit(data))}>
        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="form-group mb-5 row">
                <div className="col-lg-6 mb-2">
                  <FormLabel title="Application Guideline" />
                  <span className="text-danger ps-1 fs-4">*</span>
                </div>

                <div className="col-lg-12">
                  <MyJoditEditor
                    value={cpEditorData ?? ''}
                    control={control}
                    name="applicationGuideline"
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.applicationGuideline?.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="form-group mb-5 row">
                <div className="col-lg-6 mb-3">
                  <FormLabel title="Who Can Apply" />
                  <span className="text-danger ps-1 fs-4">*</span>
                </div>

                <div className="col-lg-12">
                  <MyJoditEditor
                    value={cpEditorData ?? ''}
                    control={control}
                    name="whoCanApply"
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.whoCanApply?.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="form-group mb-5 row">
                <div className="col-lg-6 mb-3">
                  <FormLabel title="List Of Required Document" />
                  <span className="text-danger ps-1 fs-4">*</span>
                </div>

                <div className="col-lg-12">
                  <MyJoditEditor
                    value={cpEditorData ?? ''}
                    control={control}
                    name="requiredDocuments"
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.requiredDocuments?.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="form-group mb-5 row">
                <div className="col-lg-6 mb-3">
                  <FormLabel title="Additional Information" />
                </div>

                <div className="col-lg-12">
                  <MyJoditEditor
                    value={cpEditorData ?? ''}
                    control={control}
                    name="additionalInformation"
                  />
                </div>
              </div>
              <div className="form-group mb-5 row">
                <div className="col-lg-6 mb-3">
                  <FormLabel title="Policy" />
                </div>

                <div className="col-lg-12">
                  <MyJoditEditor
                    value={cpEditorData ?? ''}
                    control={control}
                    name="policy"
                  />
                </div>
              </div>
              <div>
                <div className="d-flex justify-content-end gap-2">
                  <Button
                    style={{
                      background: 'white',
                      color: 'black'
                    }}
                    variant="secondary"
                    type="button"
                    className="px-5"
                    onClick={prevStep}>
                    Previous
                  </Button>

                  <Button
                    variant="secondary"
                    type="submit"
                    className="px-5"
                    disabled={
                      coutryWiseVisaUpdateLoading || coutryWiseVisaPostLoading
                    }>
                    {state
                      ? coutryWiseVisaUpdateLoading
                        ? 'Updating'
                        : 'Update'
                      : coutryWiseVisaPostLoading
                        ? 'Saving'
                        : 'Save'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
