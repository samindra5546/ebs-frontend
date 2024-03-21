import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useForm } from 'react-hook-form';
import {
  policySetupDefaultValues as defaultValues,
  policySetupSchema as schema
} from './PolicySetupFormOptions';
import { CustomInput } from '../../../shared/hook-form-components';

export const PolicySetup = () => {
  const { handleSubmit, control } = useForm({
    mode: 'all',
    defaultValues,
    resolver: yupResolver(schema)
  });

  const onSubmit = handleSubmit((data) => {
    console.log('📢[PolicySetup.jsx:17]: data: ', data);
  });

  return (
    <form className="form-validate" onSubmit={onSubmit} noValidate>
      <div className="card">
        <div className="card-body">
          <div className="row gy-4">
            <div>
              <h4>Policies</h4>
              <hr />
              <p className="text-muted">
                Guests will see these policies when they will search for
                Properties. Policies should be written very clearly and
                specifically so the guest can understand easily.
              </p>
            </div>

            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="checkInFrom"
                label="Check-In"
                placeholder="Check in time"
              />
            </div>

            <div className="col-12 d-flex justify-content-end">
              <button type="submit" className="btn btn-primary">
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
