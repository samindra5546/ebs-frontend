import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState, Fragment } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { schema } from './ServiceWiseSupplierFormValidation';
import { usePostMutation, usePutMutation } from '../../../shared/api/Mutations';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import {
  CustomAdvanceSelect,
  CustomCheck,
  CustomInput
} from '../../../shared/hook-form-components';

const ServiceWiseSupplierSetup = () => {
  const { state } = useLocation();
  const [roomViewId, setRoomViewId] = useState('');
  const [initialValues, setInitialValues] = useState(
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
    defaultValues: initialValues,
    resolver: yupResolver(schema)
  });

  const { mutate: hotelPostMutation } = usePostMutation(`/roomViews`, {
    onSuccess: (res) => {
      if (res) {
        setRoomViewId(res?.data?.data?.id);
        setInitialValues(res.data.data);
      }
    }
  });
  const { mutate: hotelPutMutation } = usePutMutation(
    `/roomViews/${roomViewId}`,
    {
      onSuccess: (res) => {
        if (res?.data) {
          setRoomViewId(res?.data?.data?.id);
          setInitialValues(res.data.data);
        }
      }
    }
  );
  useEffect(() => {
    if (state?.data?.id) {
      setRoomViewId(state?.data?.id);
    }
  }, [state]);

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
    <Fragment>
      <div className="mb-4">
        <CreateOrBackToList
          path="/hotel-service-wise-supplier-list"
          type="Back to List"
        />
      </div>

      <div className="d-flex justify-content-between mb-3 gap-3">
        <div>
          <h2>Service Wise Supplier Creation</h2>
        </div>
      </div>
      <div>
        <>
          <PageTitle
            activeMenu={
              !roomViewId
                ? 'hotel-service-wise-supplier-list / Service Wise Supplier Creation'
                : 'hotel-service-wise-supplier-list / Service Wise Supplier Update'
            }
            motherMenu="Hotel Service"
          />

          <form className="form-validation" onSubmit={handleSubmit(onSubmit)}>
            <div className="card">
              <div className="card-header">
                <h4 className="fw-bold">Service Wise Supplier</h4>
              </div>
              <div className="card-body">
                <div className="row mb-3">
                  <div className="col-lg-6 mb-sm-3">
                    <CustomAdvanceSelect
                      control={control}
                      name="hotelName"
                      isRequired
                      label="Supplier Name / Code"
                      defaultValue=""
                      options=""
                      onChange=""
                    />
                  </div>
                </div>
                <div className="col-lg-6 mb-sm-3">
                  <CustomInput
                    isMultiline
                    name="remarks"
                    control={control}
                    label="Remarks"
                    placeholder="Write Remarks"
                  />
                </div>

                {/* <div className="row mb-3">
                  <div className="col-xl-6">
                    <CustomCheck
                      name="isActive"
                      control={control}
                      label="Status"
                      isRequired
                      options={[
                        { label: 'Active', value: true },
                        { label: 'Inactive', value: false }
                      ]}
                      inlineLabel
                    />
                  </div>
                </div> */}
              </div>
            </div>

            <div className="d-flex justify-content-end gap-4">
              <Button
                variant="outline-secondary"
                type="reset"
                className="px-5"
                onClick={() => {
                  roomViewId ? reset(initialValues) : reset();
                }}>
                Reset
              </Button>
              <Button variant="secondary" type="submit" className="px-5">
                {roomViewId ? 'Update' : 'Save'}
              </Button>
            </div>
          </form>
        </>
      </div>
    </Fragment>
  );
};

export default ServiceWiseSupplierSetup;
