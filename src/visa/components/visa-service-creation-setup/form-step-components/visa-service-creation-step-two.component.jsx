import React, { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
  usePostMutation,
  usePutMutation
} from '../../../../shared/api/Mutations';
import { AppCardHeader } from '../../../../shared/components/card/CardHeader';
import FormLabel from '../../../../shared/components/FormLabel';
import MyJoditEditor from '../../../../shared/hook-form-components/MyJoditEditor';
import useHookForm from '../../../../shared/hooks/useHookForm';
import { stepTwoSchema } from './step-two-form-options';

export const VisaServiceCreationStepTwo = ({
  formData,
  state,
  prevStep = () => {}
}) => {
  const [updatedServiceId, setUpdatedServiceId] = useState(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors }
  } = useHookForm({
    defaultValues: formData,
    schema: stepTwoSchema
  });

  //save visa service mutate
  const {
    mutate: coutryWiseVisaPostMutate,
    isLoading: countryWiseVisaPostLoading
  } = usePostMutation(`/countryWiseVisaService`, {
    onSuccess: (response) => {
      navigate('/visa-service-list/create', {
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
    isLoading: countryWiseVisaUpdateLoading
  } = usePutMutation(`/countryWiseVisaService/${updatedServiceId}`, {
    onSuccess: () => {
      prevStep();
    }
  });

  const onSubmit = (data) => {
    const dataObj = { ...formData, ...data };

    const { inheritFrom, ...newObj } = dataObj;

    if (!state) {
      coutryWiseVisaPostMutate(newObj);
    } else {
      coutryWiseVisaUpdateMutate(newObj);
    }
  };

  useEffect(() => {
    setUpdatedServiceId(state?.inheritFromId);
  }, []);

  const [cpEditorData, setCpEditorData] = useState('');

  return (
    <div className="card">
      <AppCardHeader title="Visa Guidelines" />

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
                      countryWiseVisaUpdateLoading || countryWiseVisaPostLoading
                    }>
                    {state
                      ? countryWiseVisaUpdateLoading
                        ? 'Updating'
                        : 'Update'
                      : countryWiseVisaPostLoading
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

