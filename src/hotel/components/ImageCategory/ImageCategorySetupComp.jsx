import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import * as yup from 'yup';
import { useHotelPost, useHotelPut } from '../../api/hotelQueryClient';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomInput } from '../../../shared/hook-form-components';
import CustomCheck from '../../../shared/hook-form-components/CustomCheck';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';

export const ImageCategorySetupComp = () => {
  const stateDefaultValues = {
    updateId: null,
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

  useEffect(() => {
    if (states.updateId) {
      refillForm();
    }
  }, [states.updateId]);

  const { control, reset, handleSubmit, setValue } = useForm({
    mode: 'all',
    defaultValues: {
      name: '',
      description: '',
      isActive: true
    },
    resolver: yupResolver(
      yup.object().shape({
        name: yup.string().required('Image category name is required'),
        description: yup.string().notRequired(),
        isActive: yup.boolean().required('Image category status is required')
      })
    )
  });

  const { mutate: postMutate, isLoading: postLoading } =
    useHotelPost('/imageCategories');
  const { mutate: putMutate, isLoading: putLoading } = useHotelPut(
    `/imageCategories/${states.updateId}`
  );

  function refillForm() {
    setValue('name', states.formState?.name);
    setValue('description', states.formState?.description);
    setValue('isActive', states.formState?.isActive);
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
      <PageTitle activeMenu="Create" motherMenu="Image Category" />
      <CreateOrBackToList path="/image-category-list" title="Back to List" />
      <div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card">
            <div className="card-header">
              <h4 className="fw-bold">Image Category Setup</h4>
            </div>
            <div className="card-body">
              <div className="row mb-3">
                <div className="col-lg-6 mb-sm-3">
                  <CustomInput
                    control={control}
                    name="name"
                    placeholder="Enter image category name"
                    label="Image Category"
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
                  <CustomCheck
                    control={control}
                    name="isActive"
                    label="Status"
                    type="switch"
                    defaultValue={true}
                    options={[{ label: '', value: true }]}
                    inlineLabel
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
