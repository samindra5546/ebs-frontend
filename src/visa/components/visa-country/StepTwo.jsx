import React, { Fragment } from 'react';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useFieldArray, useForm } from 'react-hook-form';
import { useVisaPost, useVisaPut } from '../../visa-api/visaQueryClient';

const StepTwo = ({ prevStep, formData, setFormData, visaCountryId }) => {
  const visaCountryStepTwoSchema = yup
    .object({
      faq: yup.array().of(
        yup.object().shape({
          serialNumber: yup.string(),
          question: yup.string().trim().required('Question is required'),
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
  } = useForm({
    mode: 'all',
    resolver: yupResolver(visaCountryStepTwoSchema),
    defaultValues: formData.stepTwo
  });

  const { fields, append, remove } = useFieldArray({
    name: 'faq',
    control
  });

  const { mutate: visaCountryCreateMutate, isLoading: addCountryLoading } =
    useVisaPost(`/visaCountries`);

  //  update mutation
  const {
    mutate: visaCountryUpdateMutate,
    isLoading: visaCountryUpdateLoading
  } = useVisaPut(`/visaCountries/${visaCountryId}`, {
    onSuccess: (response) => {}
  });

  const handleFormSubmit = (data) => {
    setFormData((prevState) => ({ ...prevState, stepTwo: data }));

    const requestForm = new FormData();

    if (visaCountryId) {
      requestForm.append('id', visaCountryId);
    }

    requestForm.append('imageFile', formData?.stepOne?.imageFile);
    requestForm.append('bannerFile', formData?.stepOne?.bannerFile);

    console.log(
      '🚀 ~ file: StepTwo.jsx:68 ~ handleFormSubmit ~ formData?.stepOne?.countryTagSorts:',
      formData?.stepOne?.countryTagSorts
    );

    const result = formData?.stepOne?.countryTagSorts.filter(
      (tag) => tag.tagIdentifierId != ''
    );

    const obj = {
      countryId: formData?.isEditMode
        ? formData?.stepOne?.countryId
        : formData?.stepOne?.countryId?.value,
      isActive: formData?.stepOne?.isActive,
      tagIdentifierRequests: result,
      countryWiseFAQRequests: data.faq
    };

    console.log('OOOO', obj);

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
            <div className="card-body">
              {fields.map((field, index) => (
                <Fragment key={index}>
                  <div className="row">
                    <div className="col-md-1 mt-3" style={{ width: '80px' }}>
                      <label className="form-label fw-bold mb-3">
                        SL No
                        <span className="text-danger">&nbsp;</span>
                      </label>
                      <span
                        style={{
                          backgroundColor: '#F4F4F4',
                          padding: '5px 10px',
                          border: '1px solid #F4F4F0',
                          borderRadius: '5px',
                          marginTop: '25px'
                        }}>
                        {('0' + Number(index + 1)).slice(-2)}
                      </span>
                    </div>

                    <input
                      className="form-control"
                      placeholder="Write serialNumber"
                      {...register(`faq.${index}.serialNumber`)}
                      value={index + 1}
                      type="hidden"
                    />

                    <div className="col-md-5 mt-3">
                      <label
                        className="form-label fw-bold"
                        htmlFor={`faq.${index}.question`}>
                        Question
                        <span className="text-danger">&nbsp;</span>
                      </label>
                      <input
                        className="form-control"
                        placeholder="Write Question Here"
                        {...register(`faq.${index}.question`)}
                        id={`faq.${index}.question`}
                      />

                      {errors && (
                        <p className="text-danger m-0">
                          {errors.faq?.[index]?.question?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-md-5 mt-3">
                      <label
                        className="form-label fw-bold"
                        htmlFor={`faq.${index}.answer`}>
                        Answer
                        <span className="text-danger">&nbsp;</span>
                      </label>
                      <input
                        className="form-control"
                        placeholder="Write Answer Here"
                        {...register(`faq.${index}.answer`)}
                        id={`faq.${index}.answer`}
                      />

                      {errors && (
                        <p className="text-danger m-0">
                          {errors.faq?.[index]?.answer?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-md-2 mt-5 d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-success px-2 py-0"
                        onClick={() => append({ question: '', answer: '' })}>
                        <i className="fa-solid fa-plus"></i>
                      </button>
                      {index > 0 ? (
                        <button
                          type="button"
                          className="btn btn-danger px-2 py-0"
                          onClick={() => remove(index)}>
                          <i className="bi bi-trash-fill"></i>
                        </button>
                      ) : (
                        <button
                          disabled
                          type="button"
                          className="btn btn-danger px-2 py-0"
                          onClick={() => remove(index)}>
                          <i className="bi bi-trash-fill"></i>
                        </button>
                      )}
                    </div>
                  </div>
                </Fragment>
              ))}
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
