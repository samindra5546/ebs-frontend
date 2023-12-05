import React, { useState } from 'react';
import { CustomSelect } from '../../../../tour/components/hook-form-components';
import MyJoditEditor from '../../../../tour/components/hook-form-components/MyJoditEditor';
import FormLabel from '../../../../tour/components/common/FormLabel';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { stepTwoSchema } from './step-two-form-options';
import { useVisaPost } from '../../../visa-api/visaQueryClient';
import { Button } from 'react-bootstrap';

export const VisaServiceCreationStepTwo = ({
  buttonstep2Ref,
  formData,
  setFormData,
  prevStep = () => {}
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors }
  } = useForm({
    //  defaultValues: state,
    mode: 'all',
    resolver: yupResolver(stepTwoSchema)
  });

  const { mutate: coutryWiseVisaMutate, isLoading: coutryWiseVisaLoading } =
    useVisaPost(`/countryWiseVisaService`, {
      onSuccess: (response) => {}
    });

  const onSubmit = handleSubmit((data) => {
    setFormData((prevFormData) => {
      const updatedData = {
        ...prevFormData,
        ...data
      };
      
      const { inheritFrom, ...newObj } = updatedData;

      !coutryWiseVisaLoading && coutryWiseVisaMutate(newObj);

      return updatedData;
    });
  });

  console.log({ formData });

  const [cpEditorData, setCpEditorData] = useState('');
  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Visa Guidelines</h4>
      </div>
      <form onSubmit={onSubmit}>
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
                <Button
                  style={{ display: 'none' }}
                  ref={buttonstep2Ref}
                  onClick={() => {
                    onSubmit();
                  }}
                  type="submit">
                  {' '}
                  Submit
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

