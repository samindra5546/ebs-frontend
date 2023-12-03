import React, { Fragment } from 'react';
import * as yup from 'yup';
import { useFieldArray, useForm } from 'react-hook-form';

const StepTwo = ({ nextStep, prevStep, formData, setFormData }) => {
  const visaCountrySchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Visa Country Name is required')
        .max(20, "Visa Country Name shouldn't be larger than 20 characters"),

      faq: yup.array().of(
        yup.object().shape({
          question: yup.string(),
          answer: yup.string()
          // .number().transform((_, val) => (val === '' ? null : Number(val)))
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
    // resolver: yupResolver(visaCountrySchema),
    defaultValues: formData.stepTwo
  });

  const { fields, append, remove } = useFieldArray({
    name: 'faq',
    control
  });

  const handleFormSubmit = (data) => {
    console.log('data----', data);

    setFormData((prevState) => {
      const updatedData = { ...prevState, stepTwo: data };
      console.log('updatedData', updatedData);
      return updatedData;
    });

    // nextStep();
  };

  console.log('errors', errors);

  return (
    <Fragment>
      <div>
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="card">
            <div className="card-body">
              <div className="row">
                {fields.map((field, index) => (
                  <Fragment key={index}>
                    <div className="col-md-1 mt-3" style={{ width: '80px' }}>
                      <label className="form-label fw-bold">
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

                      {errors && (
                        <p className="text-danger m-0">
                          {errors.faq?.[index]?.question?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-md-4 mt-3">
                      <label className="form-label fw-bold">
                        Question
                        <span className="text-danger">&nbsp;</span>
                      </label>
                      <input
                        className="form-control"
                        placeholder="Write Question Here"
                        {...register(`faq.${index}.question`)}
                      />

                      {errors && (
                        <p className="text-danger m-0">
                          {errors.faq?.[index]?.question?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-md-5 mt-3">
                      <label className="form-label fw-bold">
                        Answer
                        <span className="text-danger">&nbsp;</span>
                      </label>
                      <input
                        className="form-control"
                        placeholder="Write Answer Here"
                        {...register(`faq.${index}.answer`)}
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
                  </Fragment>
                ))}

                {/* <div className="col-md-1 mt-5">
                  <button
                    type="button"
                    className="btn btn-success px-2 py-0"
                    onClick={() => append({ question: '', answer: '' })}>
                    <i className="fa-solid fa-plus"></i>
                  </button>
                </div> */}
              </div>
            </div>
          </div>

          <div className="float-end">
            <button
              className="btn btn-success"
              onClick={prevStep}
              style={{ marginRight: '10px' }}>
              Previous
            </button>
            <button className="btn btn-secondary">Save Country</button>
          </div>
        </form>
      </div>
    </Fragment>
  );
};

export default StepTwo;
