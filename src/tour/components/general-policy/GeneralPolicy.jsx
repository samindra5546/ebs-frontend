import React, { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import { Controller, useWatch } from 'react-hook-form';
import * as yup from 'yup';
import { useGetQuery, usePutMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import useHookForm from '../../../shared/hooks/useHookForm';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';

const GeneralPolicy = () => {
  const [generalPolicyId, setGeneralPolicyId] = useState(null);

  const gpSchema = yup
    .object({
      markupType: yup.number().notRequired(),
      defaultMarkup: yup
        .number()
        .required('Default markup is required')
        .typeError('Must be a number')
        .min(0, 'Cannot be less than 0')
        .when(['markupType'], {
          is: (markupType) => markupType === 2,
          then: (schema) => schema.max(100, 'Maximum 100')
        })
        .transform((val, orig) => (orig == '' ? undefined : val)),
      priceRange1: yup
        .number()
        .required('Price Range 1 is required')
        .typeError('Must be a number')
        .min(0, 'Cannot be less than 0')
        .max(1000000000, 'Cannot be greater than 1000000000')
        .test(
          'a1-lt-a2',
          'Price range 1 should be less than price range 2 and price range 3',
          function (value, testContext) {
            const a2 = testContext?.parent?.priceRange2;
            return value < a2;
          }
        ),
      priceRange2: yup
        .number()
        .required('Price Range 2 is required')
        .typeError('Must be a number')
        .min(0, 'Cannot be less than 0')
        .max(1000000000, 'Cannot be greater than 1000000000')
        .test(
          'a2-lt-a3',
          'Price range 2 should be greater than price range 1 and less than price range 3',
          function (value, testContext) {
            const a1 = testContext?.parent?.priceRange1;
            const a3 = testContext?.parent?.priceRange3;
            return a1 < value && value < a3;
          }
        ),
      priceRange3: yup
        .number()
        .required('Price Range 3 is required')
        .typeError('Must be a number')
        .min(0, 'Cannot be less than 0')
        .max(1000000000, 'Cannot be greater than 1000000000')
        .test(
          'a3-combined',
          'Price range 3 should be greater than price range 1 and price range 2',
          function (value, testContext) {
            const a1 = testContext?.parent?.priceRange1;
            const a2 = testContext?.parent?.priceRange2;
            return a1 < value && a2 < value;
          }
        )
    })
    .required();

  const initialValues = {
    defaultMarkup: 0,
    markupType: 2,
    priceRange1: 0,
    priceRange2: 0,
    priceRange3: 0
  };

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    trigger,
    control,
    formState: { errors }
  } = useHookForm({
    schema: gpSchema,
    defaultValues: initialValues
  });

  const markupType = useWatch({
    control,
    name: ['markupType']
  });

  const handleRevalidate = () => trigger();

  //get all general policies
  const { refetch, data: generalPolicy } = useGetQuery(
    [`/general_policy_fetch`],
    `/generalPolicies`,
    {
      // enabled: generalPolicyId == null
      onSuccess: (data) => {
        setValue(
          'markupType',
          data?.isDefaultMarkupInPercentage === true ? 2 : 1
        );
      }
    }
  );

  const setFormValues = (data) => {
    clearErrors();
    setValue('defaultMarkup', data?.defaultMarkup);
    // setValue('isDefaultMarkupInPercentage', data?.markupType === 2);
    setValue('priceRange1', data?.priceRange1);
    setValue('priceRange2', data?.priceRange2);
    setValue('priceRange3', data?.priceRange3);
  };

  if (generalPolicy && !generalPolicyId) {
    setGeneralPolicyId(generalPolicy.id);
    setFormValues(generalPolicy);
  }

  const { mutate: gpUpdateMutate , isLoading : gpUpdateLoading } = usePutMutation('/generalPolicies', {
    onSuccess: (response) => {
      setFormValues(response?.data);
      refetch();
    }
  });

  const onSubmit = (data) => {
    gpUpdateMutate({
      id: generalPolicyId,
      isDefaultMarkupInPercentage: parseInt(markupType) === 2,
      ...data
    });
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="General Policy List & Setup"
        motherMenu="General Policy"
      />

      {/* <div className="d-flex justify-content-between align-items-center p-1">
        <h2>General Policy Setup</h2>
      </div> */}

      <div className="col-lg-12">
        <div className="card">
          <AppCardHeader title="General Policy Setup" />

          <div className="card-body" style={{ paddingTop: '10px' }}>
            <div className="form-validation">
              <form
                className="form-valide"
                action="#"
                method="post"
                onSubmit={handleSubmit(onSubmit)}>
                <div>
                  <Table className="primary-table-bordered table-bordered">
                    <thead className="thead-primary">
                      <tr>
                        <th scope="col" className="w-5">
                          SL
                        </th>
                        <th scope="col" className="w-25">
                          Rule Name
                        </th>
                        <th scope="col" className="w-25">
                          Value
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      <tr>
                        <td>1</td>
                        <td>
                          <label
                            htmlFor="defaultMarkup"
                            className="m-0 p-0 d-flex align-items-center">
                            <span className="text-danger pe-1">*</span>
                            Default Markup :
                            <Controller
                              control={control}
                              name="markupType"
                              render={({ field }) => {
                                return (
                                  <div className="d-flex flex-column flex-md-row gap-3 ms-3">
                                    <div className="d-flex gap-2 align-items-center">
                                      <input
                                        type="radio"
                                        id="amount"
                                        checked={parseInt(markupType) === 1}
                                        {...field}
                                        onChange={(e) => {
                                          field.onChange(e);
                                          trigger('defaultMarkup');
                                        }}
                                        value={1}
                                      />
                                      <label
                                        className={`mb-0 ${
                                          parseInt(markupType) === 1
                                            ? 'fw-bold'
                                            : ''
                                        }`}
                                        style={
                                          parseInt(markupType) === 1
                                            ? { color: '#000' }
                                            : { color: '#555' }
                                        }
                                        role="button"
                                        htmlFor="amount">
                                        Amount
                                      </label>
                                    </div>

                                    <div className="d-flex gap-2 align-items-center">
                                      <input
                                        type="radio"
                                        id="percentage"
                                        checked={parseInt(markupType) === 2}
                                        {...field}
                                        onChange={(e) => {
                                          field.onChange(e);
                                          trigger('defaultMarkup');
                                        }}
                                        value={2}
                                      />
                                      <label
                                        className={`mb-0 ${
                                          parseInt(markupType) === 2
                                            ? 'fw-bold'
                                            : ''
                                        }`}
                                        style={
                                          parseInt(markupType) === 2
                                            ? { color: '#000' }
                                            : { color: '#555' }
                                        }
                                        role="button"
                                        htmlFor="percentage">
                                        Percentage
                                      </label>
                                    </div>
                                  </div>
                                );
                              }}
                            />
                          </label>
                        </td>
                        <td>
                          <div className="form-group row">
                            <div className="col-lg-6">
                              <input
                                type="number"
                                step="0.01"
                                className="form-control"
                                {...register('defaultMarkup')}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.defaultMarkup?.message}
                                </p>
                              )}
                            </div>
                            <div className="col-lg-1 mt-2 p-0">
                              {parseInt(markupType) === 1 ? (
                                <strong
                                  className="text-end"
                                  style={{ width: '5ch' }}>
                                  BDT
                                </strong>
                              ) : (
                                <strong
                                  className="text-end"
                                  style={{ width: '5ch' }}>
                                  %
                                </strong>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>2</td>
                        <td>
                          <span className="text-danger pe-1">*</span>Price Range
                          1 For Package Filtering
                        </td>
                        <td>
                          <div className="form-group row">
                            <div className="col-lg-6">
                              <input
                                type="number"
                                step="1"
                                className="form-control"
                                {...register('priceRange1', {
                                  valueAsNumber: true,
                                  onChange: (e) => {
                                    handleRevalidate();
                                  }
                                })}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.priceRange1?.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>3</td>
                        <td>
                          <span className="text-danger pe-1">*</span>Price Range
                          2 For Package Filtering
                        </td>
                        <td>
                          <div className="form-group row">
                            <div className="col-lg-6">
                              <input
                                type="number"
                                step="1"
                                className="form-control"
                                {...register('priceRange2', {
                                  valueAsNumber: true,
                                  onChange: (e) => {
                                    handleRevalidate();
                                  }
                                })}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.priceRange2?.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>4</td>
                        <td>
                          <span className="text-danger pe-1">*</span>Price Range
                          3 For Package Filtering{' '}
                        </td>
                        <td>
                          <div className="form-group row">
                            <div className="col-lg-6">
                              <input
                                type="number"
                                step="1"
                                className="form-control"
                                {...register('priceRange3', {
                                  valueAsNumber: true,
                                  onChange: (e) => {
                                    handleRevalidate();
                                  }
                                })}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.priceRange3?.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                </div>
                <div>
                  <div className="row">
                    <div className="form-group mt-2">
                      <div className="col-lg-12 p-0 text-end">
                        <CustomSubmit
                          isLoading={gpUpdateLoading}
                          isSubmitOnly
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default GeneralPolicy;
