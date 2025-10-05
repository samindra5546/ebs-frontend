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
import CommonInputFields, {
  CustomCheckbox
} from '../../common/CommonInputFields';
import ProfitCenterValidationSchema from '../validation/ProfitCenterValidationSchema';

export const CreateorUpdateProfitCenter = ({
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
    resolver: yupResolver(ProfitCenterValidationSchema),
    defaultValues: {
      code: '',
      name: '',
      email: '',
      status: true
    },
    values: {
      code: edititem?.code || '',
      name: edititem?.name || '',
      email: edititem?.email || '',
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
  const profitCenterApiEndpoint = API.AddProfitCenter;
  const { mutate, isLoading } = usePost(profitCenterApiEndpoint, onSuccess);

  // Update API
  const ProfitCenterUpdateEndpoint = API.UpdateProfitCenter;
  const { mutate: ProfitCenterUpdate, isLoading: Isloading } = usePut(
    ProfitCenterUpdateEndpoint,
    onSuccess
  );

  const onSubmit = (data) => {
    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(data);
    } else {
      data.id = edititem?.id;
      ProfitCenterUpdate(data);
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
                label="Profit Center Code"
                name="code"
                placeholder="Enter Profit Center Code"
                required
                type="text"
                control={control}
                errors={errors}
                disabled
                />
            </div>
            )}

            {fields
            .filter((f) => f.name !== 'code') // remove code from loop
            .map((item) => (
                <div
                className={`col-12 mb-3 ${
                    item.name === 'isActive' ? 'd-flex align-items-end' : ''
                }`}
                key={item.name}
                >
                {item?.name !== 'isActive' && (
                    <CommonInputFields
                    label={item?.label}
                    name={item?.name}
                    placeholder={item?.placeholder}
                    required={item?.isRequired}
                    type={item?.type}
                    control={control}
                    errors={errors}
                    />
                )}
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
    label: 'Profit Center Code',
    name: 'code',
    type: 'text',
    placeholder: 'Enter Profit Center Code',
    isRequired: true
  },
  {
    label: 'Profit Center Name',
    name: 'name',
    type: 'text',
    placeholder: 'Enter Profit Center Name',
    isRequired: true
  },
  {
    label: 'Email',
    name: 'email',
    type: 'text',
    placeholder: 'Enter email',
    isRequired: false
  },
  {
    label: 'Status',
    name: 'status',
    type: 'status'
  }
];
