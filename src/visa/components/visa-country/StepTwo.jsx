import React, { Fragment } from 'react';
import { useFieldArray } from 'react-hook-form';
import * as yup from 'yup';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import useHookForm from '../../../shared/hooks/useHookForm';
import { useVisaPost, useVisaPut } from '../../visa-api/visaQueryClient';
import { CustomInput } from '../../../shared/hook-form-components';
import FormLabel from '../../../shared/components/FormLabel';

const StepTwo = ({
  prevStep,
  formData,
  setFormData,
  visaCountryId,
  setVisaCountryId
}) => {
  const visaCountryStepTwoSchema = yup
    .object({
      faq: yup.array().of(
        yup.object().shape({
          serialNumber: yup.string(),
          question: yup
            .string()
            .trim()
            .max(150, 'Question size cannot exceed 150 character')
            .required('Question is required'),
          answer: yup.string().trim().required('Answer is required')
        })
      )
    })
    .required();

  // hook form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    setFocus,
    control,
    reset,
    watch,
    formState: { errors }
  } = useHookForm({
    mode: 'all',
    schema: visaCountryStepTwoSchema,
    defaultValues: formData.stepTwo
  });

  const { fields, append, remove } = useFieldArray({
    name: 'faq',
    control,
  });

  const { mutate: visaCountryCreateMutate, isLoading: addCountryLoading } =
    useVisaPost(`/visaCountries`, {
      onSuccess: (response) => {
        setVisaCountryId(response?.data?.data?.id);
        prevStep();
      }
    });

  //  update mutation
  const {
    mutate: visaCountryUpdateMutate,
    isLoading: visaCountryUpdateLoading
  } = useVisaPut(`/visaCountries/${visaCountryId}`, {
    onSuccess: (response) => {
      prevStep();
    }
  });

  const handleFormSubmit = (data) => {
    setFormData((prevState) => ({ ...prevState, stepTwo: data }));

    const requestForm = new FormData();

    if (visaCountryId) {
      requestForm.append('id', visaCountryId);
    }

    requestForm.append('imageFile', formData?.stepOne?.imageFile);
    requestForm.append('bannerFile', formData?.stepOne?.bannerFile);

    const result = formData?.stepOne?.countryTagSorts.filter(
      (tag) => tag.tagIdentifierId != ''
    );

    const serializedFaqs = data?.faq.map((faq, idx) => ({
      ...faq,
      serialNumber: idx + 1
    }));

    const obj = {
      countryId: formData?.isEditMode
        ? formData?.stepOne?.countryId
        : formData?.stepOne?.countryId?.value,
      isActive: formData?.stepOne?.isActive,
      tagIdentifierRequests: result,
      countryWiseFAQRequests: serializedFaqs
    };

    requestForm.append('request', JSON.stringify(obj));

    if (visaCountryId) {
      visaCountryUpdateMutate(requestForm);
    } else {
      // return;
      visaCountryCreateMutate(requestForm);
    }
  };

  return (
    <Fragment>
      <div>
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="card">
            <AppCardHeader title="Questions and Answers" />

            <div className="card-body ">
              {fields.map((field, index) => {
                const isFirst = index === 0
                const hasOnlyOneField = (fields?.length - 1) == 0
                return (
                  <Fragment key={field.id}>
                    <div className={`row border rounded border-2 mb-3 pb-3 ${!isFirst ? "mt-4" : ""}`}>
                      <div className="d-flex justify-content-between">
                        <button
                          type="button"
                          style={{
                            backgroundColor: 'var(--rgba-primary-1)',
                            cursor: 'auto',
                            marginTop: "-18px"
                          }}
                          className="btn bg-primary text-white fw-bold shadow-lg position-relative">
                          {index + 1 >= 10 ? `# ${index + 1}` : `# 0${index + 1}`}
                        </button>
                      </div>

                      <div className="row g-2">
                        <input
                          className="form-control"
                          placeholder="Write serialNumber"
                          {...register(`faq.${index}.serialNumber`)}
                          value={index + 1}
                          type="hidden"
                        />
                        <div className="col-lg-12 row">
                          <FormLabel title="Question" required />

                          <div className='col-lg-11'>
                            <CustomInput
                              control={control}
                              className="form-control "
                              placeholder="Write Question Here"
                              name={`faq.${index}.question`}
                              hideLabel
                            />
                          </div>

                        </div>
                        <div className="col-lg-12 row">
                          <FormLabel title="Answer" required />

                          <div className='col-lg-11'>
                            <CustomInput
                              control={control}
                              hideLabel
                              isMultiline
                              className="form-control"
                              placeholder="Write Answer Here"
                              name={`faq.${index}.answer`}
                            />
                          </div>
                          <div className="col-lg-1 d-flex align-items-end gap-2 px-0">
                            <button
                              type="button"
                              className="btn btn-lg btn-success shadow px-2 py-0"
                              onClick={() =>
                                append({
                                  question: '',
                                  answer: '',
                                  serialNumber: fields.length + 1
                                })
                              }>
                              <i className="bi bi-plus-circle-fill"></i>
                            </button>
                            {!hasOnlyOneField ? (
                              <button
                                type="button"
                                className="btn btn-lg btn-danger shadow px-2 py-0"
                                onClick={() => remove(index)}>
                                <i className="bi bi-trash-fill"></i>
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Fragment>
                )
              })}
            </div>
          </div>

          <div className="float-end">
            <button
              className="btn btn-secondary"
              type="submit"
              style={{ marginRight: '10px' }}>
              {visaCountryId ? 'Update' : 'Save'} Country
            </button>
            <button
              className="btn"
              onClick={prevStep}
              style={{ border: '1px solid gray' }}>
              Previous
            </button>
          </div>
        </form>
      </div>
    </Fragment>
  );
};

export default StepTwo;

