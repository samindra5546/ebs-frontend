import React, { Fragment, useState } from 'react';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';

import * as yup from 'yup';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import useUrlPagination from '../../../hooks/useUrlPagination';
import mutationToaster from '../../../utils/mutationToaster';
import { tourBackEnd } from '../../tour-api/tourAxiosInstance';

import GeneralPolicyTable from './GeneralPolicyTable';
import { useTourQuery, useTourPut } from '../../tour-api/tourQueryClient';

const GeneralPolicy = () => {
  const [editingDisabled, setEditing] = useState(true);
  const [submittingDisabled, setSubmitting] = useState(true);
  const { rollbackPageByRecords } = useUrlPagination();
  const [generalPolicyId, setGeneralPolicyId] = useState();

  const [isEditable, setIsEditable] = useState(false);

  const gpSchema = yup
    .object({
      defaultMarkup: yup
        .number()
        .required('percentage details is required')
        .typeError('Must be a number')
        .min(0, ' percentage cannot be negative')
        .max(100, ' percentage cannot exceed 100%'),
    })
    .required();

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: 'all',
    resolver: yupResolver(gpSchema),
  });

  //get all general policies
  const { refetch, data: allGeneralPolicies } = useTourQuery(
    [`/generalPolicies`],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //update general policy
  const { mutate: gpUpdateMutate } = useTourPut(
    '/generalPolicies',

    {
      onSuccess: () => {
        refetch();
        reset();
      },
    },
  );

  const onSubmit = (data) => {
    setIsEditable((state) => !state);

    if (generalPolicyId) {
      gpUpdateMutate({ id: generalPolicyId, ...data });
    }
  };

  const updateHandler = (item) => {
    setEditing(false);
    setSubmitting(false);
    setGeneralPolicyId(item?.id);
    setValue('defaultMarkup', item.defaultMarkup);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="General Policy" motherMenu="Tour Configuration" pageContent="General Policy" />

      <div className="row">
        {isEditable ? (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">General Policy</h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form className="form-valide" action="#" method="post" onSubmit={handleSubmit(onSubmit)}>
                    <div className="row">
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label className="col-lg-2 col-form-label" htmlFor="percentageDescription">
                            Default markup percentage
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-8">
                            <input
                              type="number"
                              step="1"
                              className="form-control"
                              id="defaultMarkup"
                              disabled={editingDisabled}
                              placeholder="Enter Percentage Details"
                              {...register('defaultMarkup')}
                            />
                            {errors && <p className="text-danger m-0">{errors.defaultMarkup?.message}</p>}
                          </div>
                        </div>
                      </div>

                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          <button type="submit" className="btn btn-primary" disabled={submittingDisabled}>
                            submit
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">General Policy List</h4>
              </div>
              <div className="card-body">
                <GeneralPolicyTable
                  data={allGeneralPolicies}
                  updateHandler={(v) => {
                    setIsEditable((state) => !state);
                    updateHandler(v);
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </Fragment>
  );
};

export default GeneralPolicy;
