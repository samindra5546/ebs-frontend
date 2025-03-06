import React, { Fragment, useRef, useState } from 'react';
import * as yup from 'yup';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import useHookForm from '../../../shared/hooks/useHookForm';
import {
  CustomAdvanceSelect,
  CustomInput
} from '../../../shared/hook-form-components';
import FormLabel from '../../../shared/components/FormLabel';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import { TourSupplierListComponent } from './TourSupplierListComponent';

export const TourWiseSupplier = () => {
  const inputFormRef = useRef(null);
  const [isSaveSuccess, setIsSaveSuccess] = useState(false);

  //tour supplier create schema
  const tourSupplierSchema = yup
    .object({
      supplierId: yup.mixed().required('Supplier is required'),
      remarks: yup
        .string()
        .max(250, "Remarks can't be greater than 250 characters")
    })
    .required();

  //POST Add tour Supplier
  const { mutate: addTourSupplierMutate, isLoading: addTourSupplierLoading } =
    usePostMutation(`/tourSuppliers`, {
      onSuccess: () => {
        setIsSaveSuccess(true);
        handleReset();
      }
    });

  const {
    register,
    handleSubmit,
    setValue,
    control,
    clearErrors,
    reset,
    formState: { errors }
  } = useHookForm({
    schema: tourSupplierSchema
  });

  const handleReset = () => {
    clearErrors();
    reset();
    setValue('supplierId', null);
  };

  const onSubmit = (data) => {
    addTourSupplierMutate({ ...data, supplierId: data?.supplierId?.value });
  };

  // get all common supplier list
  const { data: allSupplierList } = useGetQuery(
    [`supplier_list`],
    `/tourSuppliers/supplierDropDown`
  );

  const supplierOptionList = allSupplierList?.map((item) => ({
    label: item?.name,
    value: item?.id
  }));

  return (
    <>
      <PageTitle
        activeMenu={'Holidays Wise Supplier List'}
        motherMenu="Hotel Configurations"
        pageContent="Holidays Wise Supplier List"
      />

      <Fragment>
        <div ref={inputFormRef} />
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="col-lg-12 row">
            <div className="card">
              <AppCardHeader title="Add Holidays Wise Supplier" />

              <div className="card-body form-validation">
                <div className="col-lg-8 form-group row mb-3">
                  <div className="col-lg-4 col-form-label">
                    <FormLabel
                      title="Supplier Name/Code"
                      required={true}
                      xl={true}
                    />
                  </div>
                  <div className="col-lg-8 mt-2">
                    <CustomAdvanceSelect
                      control={control}
                      name="supplierId"
                      options={supplierOptionList ? supplierOptionList : []}
                      hideLabel
                      onChange={(e) => {
                        setValue('supplierId', e, {
                          shouldValidate: true
                        });
                      }}
                      isRequired
                      isLabelCenter
                    />
                  </div>
                </div>
                <div className="col-lg-8 form-group row">
                  <div className="col-lg-4 col-form-label">
                    <FormLabel title="Remarks" xl={true} />
                  </div>
                  <div className="col-lg-8 mt-2">
                    <CustomInput
                      hideLabel
                      placeholder="Write Remarks"
                      control={control}
                      name="remarks"
                      isMultiline
                      conditions={{ rows: 3 }}
                    />
                  </div>
                </div>
                <div className="mt-4 d-flex flex-row justify-content-end mr-10">
                  <CustomSubmit
                    isLoading={addTourSupplierLoading}
                    onReset={handleReset}
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      </Fragment>

      <div>
        <TourSupplierListComponent
          isSaveSuccess={isSaveSuccess}
          setIsSaveSuccess={setIsSaveSuccess}
        />
      </div>
    </>
  );
};

