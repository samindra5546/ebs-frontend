import React, { useEffect, useState } from 'react';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../Utils/breadcrumbText';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { notifySuccess } from '../../flight/components/SharedLayouts/Toaster';
import { useNavigate, useLocation } from 'react-router-dom';
import UnitOfMeasurementAddSchema from '../components/centralConfiguration/unitOfMeasurementAddSchema';
//CRUD HOOKS
import { API } from '../api/endPoint';
import usePost from '../hooks/use-post.hook';
import usePut from '../hooks/use-put.hook';
import useGET from '../hooks/use-get.hook';
import { Button, Col } from 'react-bootstrap';
import CommonInputFields from '../../accounting/components/common/CommonInputFields';

const UnitOfMeasurementCreateOrModify = ({ editItem }) => {
  const [showModal, setShowModal] = useState(false);
  const [allGlFiltered, setAllGlFiltered] = useState([]);
  const {
    MOTHER_MENU,
    UNIT_OF_MEASUREMENT_INFO,
    UNIT_OF_MEASUREMENT_UPDATE,
    UNIT_OF_MEASUREMENT_CREATE
  } = BREADCRUMB_TEXT.unitOfMeasurement;

  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode;
  const UNIT_OF_MEASUREMENT_INFOS = location.state?.data;

  const onSuccess = (message) => {
    notifySuccess(message);
    // modalClose();
    // refetch();
    fnClear();
    navigate(-1);
  };
  const {
    data: subCategoryData,
    isLoading,
    isError,
    error,
    refetch
  } = useGET(API.SUB_CATEGORY_DROPDOWN_LIST);

  const subCategoryType = subCategoryData?.data?.map((elem) => ({
    label: elem?.name,
    value: elem?.id
  }));
  const fnClear = () => {
    if (MODE === 'update') {
      setValue('subCategoryId', UNIT_OF_MEASUREMENT_INFOS?.subCategoryId);
      setValue('unitOfMeasurementName', UNIT_OF_MEASUREMENT_INFOS?.name);
      setValue(
        'isActive',
        UNIT_OF_MEASUREMENT_INFOS?.status == 'InActive' ? false : true
      );
      setValue(
        'unitOfMeasurementDescription',
        UNIT_OF_MEASUREMENT_INFOS?.description
      );
    } else {
      reset();
    }
  };
  //Create Unit Of Measurement
  const addUnitOfMeasurementEndPoint = API.ADD_UNIT_OF_MEASUREMENT;
  const {
    mutate: AddUnitOfMeasurement,
    isLoading: addUnitOfMeasurementInProgress
  } = usePost(addUnitOfMeasurementEndPoint, onSuccess);

  //Update Unit Of Measurement
  const updateUnitOfMeasurementEndPoint = API.UPDATE_UNIT_OF_MEASUREMENT;
  const {
    mutate: UpdateUnitOfMeasurement,
    isLoading: updateUnitOfMeasurementInProgress
  } = usePut(updateUnitOfMeasurementEndPoint, onSuccess);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(UnitOfMeasurementAddSchema),
    defaultValues: {
      isActive: false
    },
    values: {
      subCategoryId: UNIT_OF_MEASUREMENT_INFOS?.subCategoryId,
      unitOfMeasurementName: UNIT_OF_MEASUREMENT_INFOS?.name,
      unitOfMeasurementDescription: UNIT_OF_MEASUREMENT_INFOS?.description,
      isActive: UNIT_OF_MEASUREMENT_INFOS?.status == 'InActive' ? false : true
    }
  });

  const onSubmit = (data) => {
    if (MODE === 'create') {
      const {
        subCategoryId,
        isActive,
        unitOfMeasurementName: name,
        unitOfMeasurementDescription: description
      } = data;
      AddUnitOfMeasurement({
        name,
        description,
        isActive,
        subCategoryId
      });
    } else {
      let id = UNIT_OF_MEASUREMENT_INFOS?.id;

      const {
        subCategoryId,
        isActive,
        unitOfMeasurementName: name,
        unitOfMeasurementDescription: description
      } = data;
      UpdateUnitOfMeasurement({
        id,
        name,
        description,
        isActive,
        subCategoryId
      });
    }
  };

  const fields = [
    {
      label: 'Sub Category Name',
      name: 'subCategoryId',
      type: 'dropdown',
      placeholder: 'Select A Sub Category Name',
      required: true,
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'Unit Of Measurement Name',
      name: 'unitOfMeasurementName',
      type: 'text',
      placeholder: 'Enter Unit Of Measurement Name',
      required: true
    },
    {
      label: 'Unit Of Measurement Description',
      name: 'unitOfMeasurementDescription',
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
        activeMenu={UNIT_OF_MEASUREMENT_INFO}
        isBack
        subMenus={[
          MODE === 'update'
            ? UNIT_OF_MEASUREMENT_UPDATE
            : UNIT_OF_MEASUREMENT_CREATE
        ]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {MODE === 'update'
                  ? UNIT_OF_MEASUREMENT_UPDATE
                  : UNIT_OF_MEASUREMENT_CREATE}{' '}
                Unit Of Measurement
              </h4>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  {fields?.map((field) =>
                    field?.name === 'accountNo' && !editItem ? (
                      <div className="col-xs-12 col-sm-6" key={field?.name}>
                        <CustomFieldLayout
                          label={field?.label}
                          errors={errors}
                          type={field?.type}
                          name={field?.name}
                          required={field?.required}>
                          <Controller
                            name={field?.name}
                            control={control}
                            render={({
                              field: { value, onChange, ...rest }
                            }) => (
                              <InputGroup className="mb-3">
                                <InputGroup.Text>
                                  {watch('accParent')?.split('')[0]}
                                </InputGroup.Text>
                                <Form.Control
                                  value={value}
                                  onKeyPress={allowOnlyIntegerNumber}
                                  onChange={(e) => {
                                    if (e.target.value.length > 4) {
                                      e.preventDefault();
                                      return;
                                    }
                                    onChange(e);
                                    control.setError(field?.name, null);
                                  }}
                                />
                              </InputGroup>
                            )}
                          />
                        </CustomFieldLayout>
                      </div>
                    ) : (
                      <div className="col-xs-12 col-sm-6" key={field?.name}>
                        <div className="position-relative">
                          <CommonInputFields
                            label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            {...field}
                            {...(field?.name === 'subCategoryId'
                              ? {
                                  options: subCategoryType
                                }
                              : null)}
                          />
                        </div>
                      </div>
                    )
                  )}
                </div>
                <div className="d-flex justify-content-center gap-3 mt-4">
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={fnClear}
                    disabled={
                      addUnitOfMeasurementInProgress ||
                      updateUnitOfMeasurementInProgress
                    }>
                    Reset
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      addUnitOfMeasurementInProgress ||
                      updateUnitOfMeasurementInProgress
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

export default UnitOfMeasurementCreateOrModify;

