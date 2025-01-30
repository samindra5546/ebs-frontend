import React from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import FormInputLabel from '../../../../common/components/FormComponents/FormInputLabel';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';

const CRMSupportResponse = () => {
  const { id } = useParams();

  const { control, handleSubmit } = useForm();

  const onSubmit = () => {};

  return (
    <div>
      <PageTitle activeMenu="Support Response" motherMenu="All Support" />

      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">Support Response {id}</h4>
        </div>
        <div className="card-body">
          <div className="card-body">
            <form
              className="row col-xl-8  form-group"
              onSubmit={handleSubmit(onSubmit)}>
              <div className="form-group mb-3 row">
                <div className="col-lg-4">
                  <FormInputLabel
                    required
                    inputName="requestCode"
                    label="Request ID"
                  />
                </div>
                <div className="col-lg-6">
                  <TextInputController
                    placeholder={'Enter Request ID'}
                    control={control}
                    name="requestCode"
                  />
                </div>
                <div className={'col-lg-2'}>
                  <button type="submit" className="btn btn-primary w-100">
                    Search
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">In-Progress Requests List</h4>
        </div>
        <div className="card-body"></div>
      </div>
    </div>
  );
};

export default CRMSupportResponse;
