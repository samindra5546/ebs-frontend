import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useForm } from 'react-hook-form';

// Internal Import
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../api/endpoints';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';
import { FORM_TEXTS } from '../../utils/formText';
import CommonInputFields, { CustomCheckbox } from '../common/CommonInputFields';

import BudgetHeadValidationSchema from '../centralconfiguration/validation/budget-head-validation-schema';



export const CreateOrUpdateBudgetHead = ({ closebtn, edititem, title, refetch , fields}) => {
  
  const {
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(BudgetHeadValidationSchema),

    defaultValues: {
      code: '',
      headName: '',
      category: '',
      remarks: '',
      status: true
    },

    values: {
      code: edititem?.code || '',
      headName: edititem?.headName || '',
      category: edititem?.category || '',
      remarks: edititem?.remarks || '',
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

  // API endpoints
  const addEndpoint = API.AddBudgetHead;
  const updateEndpoint = API.UpdateBudgetHead;

  const { mutate, isLoading } = usePost(addEndpoint, onSuccess);
  const { mutate: updateMutate, isLoading: Isloading } = usePut(updateEndpoint, onSuccess);

  const onSubmit = (data) => {
    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(data);
    } else {
      data.id = edititem?.id;
      updateMutate(data);
    }
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row px-5 pt-3">

            {fields.map((item) => (
              <div className="col-6" key={item?.name}>
                {(
                  <CommonInputFields
                    label={item?.label}
                    name={item?.name}
                    placeholder={item?.placeholder}
                    required={item?.isRequired}
                    type={item?.type}
                    control={control}
                    errors={errors}
                    {...(item?.type === 'dropdown' && {
                      options: item?.options,
                      dataLabel: item?.dataLabel,
                      dataValue: item?.dataValue
                    })}
                  />
                )}
              </div>
            ))}

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <button
                type="reset"
                className="btn btn-danger mt-2"
                onClick={handleReset}
                disabled={!isDirty}
              >
                {FORM_TEXTS.CLEAR}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={!isDirty}
              >
                {title === CRUD_ACTION_TYPE.UPDATE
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
