import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { CustomInput } from '../../../shared/hook-form-components';
import CustomToggleButton from '../../../shared/hook-form-components/CustomToggleButton';
import { DevTool } from '@hookform/devtools';
import { useState } from 'react';
import { CreateOrBackToList } from '../../../shared/components/CustomTableActions';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';

export const PropertyTypeSetupComp = () => {
  const [states, setStates] = useState({
    updateMode: false,
    formState: {
      propertyTypeName: 'sdfa'
    }
  });

  const { control, reset, handleSubmit, setValue } = useForm({
    mode: 'all',
    defaultValues: {
      // propertyTypeName: null,
      // description: null,
      status: false
    },
    resolver: yupResolver(
      yup.object().shape({
        propertyTypeName: yup
          .string()
          .required('Property type name is required'),
        description: yup.string().notRequired(),
        status: yup.string().required('Property status is required')
      })
    )
  });

  const refillForm = () => {
    setValue('propertyTypeName', states.formState?.propertyTypeName);
    setValue('description', states.formState?.description);
    setValue('status', states.formState?.status);
  };

  function onSubmit(data) {
    console.log('📢[PropertyTypeSetupComp.jsx:14]: data: ', data);
  }

  return (
    <>
      <TourPageTitle activeMenu="Setup" motherMenu="Property Type" />
      <CreateOrBackToList path="/property-type-list" title="Back to List" />
      <div>
        <form id="stepOneForm" onSubmit={handleSubmit(onSubmit)}>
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
                        disabled={
                          false
                          // addCheapestFlightLoading || updateCheapestFlightLoading
                        }>
                        {
                          // updateMode
                          //   ? updateCheapestFlightLoading
                          //     ? 'Updating...'
                          //     : 'Update'
                          //   : addCheapestFlightLoading
                          //     ? 'Saving...'
                          //     : 'Save'
                        }
                        Save
                      </button>

                      {states.updateMode ? (
                        <>
                          <button
                            type="button"
                            onClick={refillForm}
                            className="btn btn-info">
                            Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => reset()}
                            className="btn btn-danger">
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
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
          <DevTool control={control} placement="bottom-left" />
        </form>
      </div>
    </>
  );
};
