import { yupResolver } from '@hookform/resolvers/yup';
import { format } from 'date-fns';
import React, { useState } from 'react';

import { useForm } from 'react-hook-form';

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import { FORM_TEXTS } from '../../../utils/formText';
import CashFlowValidationSchema from '../validation/cashFlow-validation-schema';
import CommonInputFields from '../../common/CommonInputFields';

export const CreateOrUpdateCashFlow = ({
  title,
  refetch,
  editItem,
  closeBtn,
  fields = []
}) => {
  const {
    // register,
    handleSubmit,
    // setValue,
    reset,
    watch,
    control,
    setError,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(CashFlowValidationSchema),
    defaultValues: {
      isActive: true
    },
    values: {
      caption: editItem?.caption,
      level: editItem?.level,
      parentId: editItem?.parentId,
      order: editItem?.order,
      isActive: editItem?.isActive,
      id: editItem?.id
    }
  });

  const level = watch('level');

  // Get Valid Caption Parent
  const captionParent = API.GetCaptionParent;
  const { data: parentData } = useGET(
    `${captionParent}/${level}`,
    null,
    level > 1 ? true : false
  );

  //success response
  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closeBtn();
  };

  //Add caption
  const AddCaption = API.AddCaptions;
  const { mutate, isLoading } = usePost(AddCaption, onSuccess);

  //update caption
  const UpdateCaption = API.UpdateCaptions;
  const { mutate: CFS_Update, isLoading: updateInProgress } = usePut(
    UpdateCaption,
    onSuccess
  );

  const onSubmit = (data) => {
    if (Number(level) > 1 && !Number(data?.parentId)) {
      setError('parentId', {
        type: 'manual',
        message: 'Parent is required'
      });
      return;
    }

    const formData = {
      id: data?.id,
      caption: data?.caption,
      level: Number(data?.level),
      parentId: Number(data?.parentId),
      order: Number(data?.order),
      isActive: Boolean(data?.isActive)
    };

    let formSubmit = {};

    if (Number(level) === 1 && title !== CRUD_ACTION_TYPE.UPDATE) {
      const { id, parentId, ...filteredData } = formData;
      formSubmit = filteredData;
    } else if (Number(level) > 1 && title !== CRUD_ACTION_TYPE.UPDATE) {
      const { id, ...filteredData } = formData;
      formSubmit = filteredData;
    } else formSubmit = formData;

    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(formSubmit);
    } else {
      CFS_Update(formSubmit);
    }
  };

  // clear form action
  const fnClear = () => {
    reset();
  };

  // form texts
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  return (
    <div className="card-body">
      <div className="form-validation px-5 pt-3">
        <form
          className="form-valide"
          action="#"
          method="post"
          onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            {/* <div className="col-6"> */}
            {fields?.length > 0 &&
              fields.map((field, index) => (
                <div className="col-6" key={index}>
                  <div className="form-group mb-3 row">
                    <CommonInputFields
                      label={field?.label}
                      name={field?.name}
                      placeholder={field?.placeholder}
                      required={field?.isRequired}
                      type={field?.type}
                      {...(field?.type === 'dropdown' && {
                        dataLabel: 'name',
                        dataValue: 'id',
                        options: parentData?.data ?? []
                        // getSelectedValue: getSelectedValue
                      })}
                      control={control}
                      errors={errors}
                    />
                  </div>
                </div>
              ))}

            <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={fnClear}>
                {CLEAR}
              </button>
              <button type="submit" className="btn btn-primary mt-2">
                {title === CRUD_ACTION_TYPE.UPDATE ? UPDATE : SUBMIT}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

