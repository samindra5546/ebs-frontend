import React from 'react'
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import CommonCOAMapValidationSchema from '../validation/common-coa-map-vliadation-schema';
import { CRUD_ACTION_TYPE } from './../../../utils/crudActionTypes';

const CreateUpdateCommonCOAMap = ({ closebtn, editItem, title, refetch }) => {

  // hooks
  const { 
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    formState: { errors } } = useForm({
    resolver: yupResolver(CommonCOAMapValidationSchema),
    defaulValues: {},
    values: {},
  });

  // functions
  // -- submit event
  const onSubmit = (data) => {
    console.log('data: ', data);
  };

  // -- success event
  const onSuccess = (message) => {
    notifySuccess(message);
    closebtn();
    refetch();
    fnClear();
  };

  // -- clear form states
  const fnClear = () => {
    if (title === CRUD_ACTION_TYPE.UPDATE) {
      setValue();
      return;
    }

    clearErrors();
    reset();
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row px-5 pt-3">
            {/* inputs */}
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateUpdateCommonCOAMap