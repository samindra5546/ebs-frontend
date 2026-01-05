import React, { useEffect, useState } from 'react';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../Utils/breadcrumbText';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { notifySuccess } from '../../flight/components/SharedLayouts/Toaster';
import { useNavigate, useLocation } from 'react-router-dom';
import SupplierManagementAddSchema from '../components/centralConfiguration/supplierManagementAddSchema';
//CRUD HOOKS
import { API } from '../api/endPoint';
import usePost from '../hooks/use-post.hook';
import usePut from '../hooks/use-put.hook';
import CommonInputFields from '../../accounting/components/common/CommonInputFields';

const SupplierCreateOrModify = ({ editItem }) => {
  const {
    MOTHER_MENU,
    SUPPLIER_INFO,
    SUPPLIER_MODIFY_UPDATE,
    SUPPLIER_MODIFY_CREATE
  } = BREADCRUMB_TEXT.supplierManagement;

  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode;
  const SUPPLIER_INFOS = location.state?.data;

  const onSuccess = (message) => {
    notifySuccess(message);
    fnClear();
    navigate(-1);
  };
  const fnClear = () => {
    if (MODE === 'update') {
      setValue('isActive', SUPPLIER_INFOS?.status == 'InActive' ? false : true);
      setValue('supplierDescription', SUPPLIER_INFOS?.description);
      setValue('supplierName', SUPPLIER_INFOS?.name);
    } else {
      reset();
    }
  };

  //Create Supplier
  const addSupplierEndPoint = API.ADD_SUPPLIER;
  const { mutate: AddSupplier, isLoading: addSupplierInProgress } = usePost(
    addSupplierEndPoint,
    onSuccess
  );

  //Update Supplier
  const updateSupplierEndPoint = API.UPDATE_SUPPLIER;
  const { mutate: UpdateSupplier, isLoading: updateSupplierInProgress } =
    usePut(updateSupplierEndPoint, onSuccess);

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(SupplierManagementAddSchema),
    defaultValues: {
      isActive: false
    },
    values: {
      supplierName: SUPPLIER_INFOS?.name,
      supplierDescription: SUPPLIER_INFOS?.description,
      isActive: SUPPLIER_INFOS?.status == 'InActive' ? false : true
    }
  });

  const onSubmit = (data) => {
    if (MODE === 'create') {
      const {
        isActive,
        supplierName: name,
        supplierDescription: description
      } = data;
      AddSupplier({
        name,
        description,
        isActive
      });
    } else {
      let id = SUPPLIER_INFOS?.id;

      const {
        isActive,
        supplierName: name,
        supplierDescription: description
      } = data;
      UpdateSupplier({
        id,
        name,
        description,
        isActive
      });
    }
  };

  const fields = [
    {
      label: 'Supplier Name',
      name: 'supplierName',
      type: 'text',
      placeholder: 'Enter Supplier Name',
      required: true
    },
    {
      label: 'Supplier Description',
      name: 'supplierDescription',
      type: 'textarea',
      placeholder: 'Enter description',
      style: { minHeight: '100px' },
      required: true
    },
    {
      label: 'Status',
      name: 'isActive',
      placeholder: 'Check Status',
      type: 'status'
    }
  ];

  return (
    <>
      <PageTitle
        motherMenu={`${MOTHER_MENU}`}
        activeMenu={SUPPLIER_INFO}
        isBack
        subMenus={[
          MODE === 'update' ? SUPPLIER_MODIFY_UPDATE : SUPPLIER_MODIFY_CREATE
        ]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {MODE === 'update'
                  ? SUPPLIER_MODIFY_UPDATE
                  : SUPPLIER_MODIFY_CREATE}{' '}
                Supplier
              </h4>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  {fields?.map((field) => (
                    <div className="col-xs-12 col-sm-6" key={field?.name}>
                      <div className="position-relative">
                        <CommonInputFields
                          label={field?.label}
                          errors={errors}
                          type={field?.type}
                          name={field?.name}
                          control={control}
                          {...field}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="d-flex justify-content-center gap-3 mt-4">
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={fnClear}
                    disabled={
                      addSupplierInProgress || updateSupplierInProgress
                    }>
                    Reset
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      addSupplierInProgress || updateSupplierInProgress
                    }>
                    {MODE === 'create' ? 'Save' : 'Update'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SupplierCreateOrModify;

