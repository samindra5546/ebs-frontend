import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import * as yup from 'yup';
import { CreateOrBackToList } from '../../../shared/components/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomInput } from '../../../shared/hook-form-components';
import CustomToggleButton from '../../../shared/hook-form-components/CustomToggleButton';
import { useHotelPost, useHotelPut } from '../../api/hotelQueryClient';

export const PropertyTypeSetupComp = () => {
  const stateDefaultValues = {
    updateId: false,
    formState: {}
  };
  const [states, setStates] = useState(stateDefaultValues);

  const { state: routerState } = useLocation();

  useEffect(() => {
    if (routerState?.id) {
      setStates((prev) => ({
        ...prev,
        updateId: parseInt(routerState?.id),
        formState: routerState?.data
      }));
    }
  }, [routerState?.id]);

  const { control, reset, handleSubmit, setValue } = useForm({
    mode: 'all',
    defaultValues: {
      propertyTypeName: '',
      description: '',
      status: true
    },
    resolver: yupResolver(
      yup.object().shape({
        propertyTypeName: yup
          .string()
          .required('Property type name is required'),
        description: yup.string().notRequired(),
        status: yup.boolean().required('Property type status is required')
      })
    )
  });

  const { mutate: postMutate, isLoading: postLoading } =
    useHotelPost('/propertyTypes');
  const { mutate: putMutate, isLoading: putLoading } = useHotelPut(
    `/propertyTypes/${states.updateId}`
  );

  function refillForm() {
    setValue('propertyTypeName', states.formState?.propertyTypeName);
    setValue('description', states.formState?.description);
    setValue('status', states.formState?.status);
  }

  function resetUpdateMode() {
    reset();
    setStates((prev) => ({
      ...prev,
      updateId: null,
      formState: {}
    }));
  }

  function onSubmit(data) {
    if (states.updateId) {
      putMutate(data);
    } else {
      postMutate(data);
    }
  }

  return (
    <>
      <PageTitle activeMenu="Create" motherMenu="Property Type" />
      <CreateOrBackToList path="/property-type-list" title="Back to List" />
      <div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card">
            <div className="card-header">
              <h4 className="fw-bold">Property Type Setup</h4>
            </div>
            <div className="card-body">
              <div className="row mb-3">
                <div className="col-lg-6 mb-sm-3">
                  <CustomInput
                    control={control}
                    name="propertyTypeName"
                    placeholder="Enter property type name"
                    label="Property Type"
                  />
                </div>

                <div className="col-lg-6 mb-sm-3"></div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-6 mb-sm-3">
                  <CustomInput
                    control={control}
                    name="description"
                    placeholder="Enter description"
                    label="Description"
                    isMultiline
                  />
                </div>
                <div className="col-lg-6 mb-sm-3"></div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-6 mb-sm-3">
                  <CustomToggleButton
                    control={control}
                    name="status"
                    label="Status"
                  />
                </div>
                <div className="col-lg-6 mb-sm-3"></div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-6 mb-sm-3">
                  <div className="form-group mb-3 row gap-2">
                    <div className="col-lg-8 ms-auto d-flex gap-1">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={postLoading || putLoading}>
                        {states.updateId
                          ? putLoading
                            ? 'Updating...'
                            : 'Update'
                          : postLoading
                            ? 'Saving...'
                            : 'Save'}
                      </button>

                      {states.updateId ? (
                        <>
                          <button
                            type="button"
                            onClick={refillForm}
                            className="btn btn-info">
                            Reset
                          </button>
                          <button
                            type="reset"
                            onClick={resetUpdateMode}
                            className="btn btn-danger">
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="reset"
                          onClick={() => reset()}
                          className="btn btn-danger">
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="col-lg-6 mb-sm-3"></div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};
