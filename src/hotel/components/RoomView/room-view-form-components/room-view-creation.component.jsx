import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { CustomInput } from '../../../../tour/components/hook-form-components';
import { useHotelPost, useHotelPut } from '../../../api/hotelQueryClient';
import { schema } from './room-view-form-validation.';
import PageTitle from '../../../../shared/components/Pagetitle';

export const RoomViewCreation = () => {
  const { state } = useLocation();
  const [roomViewId, setRoomViewId] = useState('');
  const [isEditMode, setIsEditMode] = useState(!!state?.data);
  const [init, setInit] = useState(
    state?.data
      ? state.data
      : {
          id: '',
          name: '',
          description: '',
          isActive: true
        }
  );

  const {
    register,
    reset,
    handleSubmit,
    control,
    getValues,
    formState: { errors },
    setValue
  } = useForm({
    mode: 'all',
    defaultValues: init,
    resolver: yupResolver(schema)
  });

  // const setFormFunction = (item) => {
  //   setValue('name', item.name);
  //   setValue('description', item.description);
  //   setValue('isActive', item.isActive);
  // };
  console.log(init, 'init');
  const { mutate: hotelPostMutation } = useHotelPost(`/roomViews`, {
    onSuccess: (res) => {
      if (res) {
        console.log(res?.data?.data?.id, '777');
        setRoomViewId(res?.data?.data?.id);
        setInit(res.data.data);
        setIsEditMode(true);
      }
    }
  });
  const { mutate: hotelPutMutation } = useHotelPut(`/roomViews/${roomViewId}`, {
    onSuccess: (res) => {
      if (res?.data) {
        setRoomViewId(res?.data?.data?.id);

        setInit(res.data.data);
      }
    }
  });

  const onSubmit = (formValues) => {
    if (roomViewId) {
      hotelPutMutation({
        id: roomViewId,
        ...formValues
      });
    } else {
      hotelPostMutation(formValues);
    }
  };

  return (
    <div>
      <>
        <PageTitle
          activeMenu={
            !state?.data?.id
              ? 'hotel-room-view-list / Room View Creation'
              : 'hotel-room-view-list / Room View Update'
          }
          motherMenu="hotel service"
        />

        <form id="stepOneForm" onSubmit={handleSubmit(onSubmit)}>
          <div className="card">
            <div className="card-header">
              <h4 className="fw-bold">Room View Setup</h4>
            </div>
            <div className="card-body">
              <div className="row mb-3">
                <div className="col-lg-6 mb-sm-3">
                  <CustomInput
                    isRequired
                    name="name"
                    control={control}
                    label="Room View Name"
                    placeholder="Write Room View Name"
                  />
                </div>
              </div>
              <div className="col-lg-6 mb-sm-3">
                <CustomInput
                  isMultiline
                  name="description"
                  control={control}
                  label="Description"
                  placeholder="Write Description"
                />
              </div>

              <div className="row mb-3">
                <div className="col-xl-6">
                  <div className="text-nowrap d-flex gap-2 align-items-center">
                    <label
                      role="button"
                      className="col-lg-4 col-form-label user-select-none text-dark fw-bold"
                      htmlFor="isActive">
                      Status
                    </label>
                    <div className="col-lg-6 form-check form-switch">
                      <input
                        defaultChecked={
                          getValues('isActive') != undefined
                            ? getValues('isActive')
                            : true
                        }
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="isActive"
                        {...register('isActive')}
                      />
                      <label
                        htmlFor="isActive"
                        className="form-check-label mx-2">
                        {getValues('isActive') == true ? 'Active' : 'Inactive'}
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-4">
            <Button
              variant="outline-secondary"
              type="reset"
              className="px-5"
              onClick={() => {
                isEditMode ? reset(init) : reset();
              }}>
              Reset
            </Button>
            <Button variant="secondary" type="submit" className="px-5">
              {isEditMode ? 'Update' : 'Save'}
            </Button>
          </div>
        </form>
      </>
    </div>
  );
};
