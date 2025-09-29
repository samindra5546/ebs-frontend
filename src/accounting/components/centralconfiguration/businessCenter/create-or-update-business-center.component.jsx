import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useForm } from 'react-hook-form';

// Internal Import
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields from '../../common/CommonInputFields';
import BusinessCenterValidationSchema from '../validation/BusinessCenterValidationSchema';

export const CreateorUpdateBusinessCenter = ({
  closebtn,
  edititem,
  title,
  refetch
}) => {
  const {
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(BusinessCenterValidationSchema),
    defaultValues: {
      code: null,
      name: '',
      status: false
    },
    values: {
      code: edititem?.code || '',
      name: edititem?.name || '',
      status: edititem?.status ?? false
    }
  });

  const handleReset = () => reset();

  const onSuccess = (message) => {
    notifySuccess(message);
    closebtn();
    refetch();
    handleReset();
  };

  // Add API
  const businessCenterApiEndpoint = API.AddBusinessCenter;
  const { mutate, isLoading } = usePost(businessCenterApiEndpoint, onSuccess);

  // Update API
  const BusinessCenterUpdateEndpoint = API.UpdateBusinessCenter;
  const { mutate: BusinessCenterUpdate, isLoading: Isloading } = usePut(
    BusinessCenterUpdateEndpoint,
    onSuccess
  );

  const onSubmit = (data) => {
    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(data);
    } else {
      data.id = edititem?.id;
      BusinessCenterUpdate(data);
    }
  };

  return (
    <div>
      <div className="card-body pb-0">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            {title === CRUD_ACTION_TYPE.UPDATE && (
              <div className="col-12 mb-3">
                <CommonInputFields
                  label="Business Center Code"
                  name="code"
                  placeholder="Enter Business Center Code"
                  required
                  type="text"
                  control={control}
                  errors={errors}
                  disabled
                />
              </div>
            )}

            {fields
              .filter((f) => f.name !== 'code') // remove code if update
              .map((item) => (
                <div
                  className="col-12 mb-3"
                  key={item.name}
                >
                  <CommonInputFields
                    label={item?.label}
                    name={item?.name}
                    placeholder={item?.placeholder}
                    required={item?.isRequired}
                    type={item?.type}
                    control={control}
                    errors={errors}
                  />
                </div>
              ))}

            <div className="d-flex align-items-center justify-content-center pt-0 gap-3">
              <button
                type="reset"
                className="btn btn-danger mt-2"
                onClick={handleReset}
                disabled={!isDirty || isLoading || Isloading}
              >
                {FORM_TEXTS.CLEAR}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={!isDirty || isLoading || Isloading}
              >
                {(isLoading || Isloading)
                  ? 'Processing...'
                  : title === CRUD_ACTION_TYPE.UPDATE
                  ? FORM_TEXTS.UPDATE
                  : FORM_TEXTS.SUBMIT}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const fields = [
  {
    label: 'Business Center Code',
    name: 'code',
    type: 'text',
    placeholder: 'Enter Business Center Code',
    isRequired: true
  },
  {
    label: 'Business Center Name',
    name: 'name',
    type: 'text',
    placeholder: 'Enter Business Center Name',
    isRequired: true
  },
  {
    label: 'Status',
    name: 'status',
    type: 'status'
  }
];
