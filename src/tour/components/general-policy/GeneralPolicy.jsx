import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { useTourPut, useTourQuery } from '../../tour-api/tourQueryClient';
import TourPageTitle from '../common/TourPageTitle';

const GeneralPolicy = () => {
  const [generalPolicyId, setGeneralPolicyId] = useState(null);

  const gpSchema = yup
    .object({
      defaultMarkup: yup
        .number()
        .required('Default markup is required')
        .typeError('Must be a number')
        .min(0.01, 'Cannot be less than 0')
        .max(100, 'Cannot be more than 100'),
      priceRange1: yup
        .number()
        .min(0, 'Cannot be less than 0')
        .max(1000000000, 'Cannot be greater than 1000000000')
        .test(
          'a1-lt-a2',
          'Price range 1 should be less than price range 2 and price range 3',
          function (value, testContext) {
            const a2 = testContext?.parent?.priceRange2;
            console.log({ testContext, value });
            return value < a2;
          }
        ),
      priceRange2: yup
        .number()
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
    priceRange1: 0,
    priceRange2: 0,
    priceRange3: 0
  };

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    clearErrors,
    trigger,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(gpSchema),
    defaultValues: initialValues
  });

  const handleRevalidate = () => trigger();

  //get all general policies
  const { refetch, data: generalPolicy } = useTourQuery(
    [`/general_policy_fetch`],
    `/generalPolicies`,
    {
      // enabled: generalPolicyId == null
    }
  );

  const setFormValues = (data) => {
    clearErrors();
    setValue('defaultMarkup', data?.defaultMarkup);
    setValue('priceRange1', data?.priceRange1);
    setValue('priceRange2', data?.priceRange2);
    setValue('priceRange3', data?.priceRange3);
  };

  if (generalPolicy && !generalPolicyId) {
    setGeneralPolicyId(generalPolicy.id);
    setFormValues(generalPolicy);
  }

  const { mutate: gpUpdateMutate } = useTourPut('/generalPolicies', {
    onSuccess: (response) => {
      setFormValues(response?.data);
      refetch();
    }
  });

  const onSubmit = (data) => {
    gpUpdateMutate({ id: generalPolicyId, ...data });
  };

  return (
    <Fragment>
      <TourPageTitle
        activeMenu="General Policy"
        motherMenu="Tour Configuration"
        pageContent="General Policy"
      />

      <div className="col-lg-12">
        <div className="card">
          <div className="card-header">
            <h1
              className="card-title fw-bold fs-24"
              style={{ color: '#362465' }}>
              General Policy Setup
            </h1>
          </div>
          <div className="card-body">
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
                        <td>Default Markup (%)</td>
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
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>2</td>
                        <td>Price Range 1 For Package Filtering</td>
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
                        <td>Price Range 2 For Package Filtering</td>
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
                        <td>Price Range 3 For Package Filtering</td>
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
                        <button type="submit" className="btn btn-primary">
                          Save Policy
                        </button>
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
