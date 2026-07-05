import React, { useEffect, useState } from 'react';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../Utils/breadcrumbText';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { notifySuccess } from '../../flight/components/SharedLayouts/Toaster';
import { useNavigate, useLocation } from 'react-router-dom';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SubCategoryManagementAddSchema from '../components/centralConfiguration/subCategoryManagementAddSchema';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
//CRUD HOOKS
import { API } from '../api/endPoint';
import usePost from '../hooks/use-post.hook';
import usePut from '../hooks/use-put.hook';
import useGET from '../hooks/use-get.hook';
import useGET2 from '../../accounting/hooks/use-get.hook';
import Swal from 'sweetalert2';
import { Button, Col, Form, InputGroup } from 'react-bootstrap';
import CommonInputFields, {
  CustomFieldLayout
} from '../../accounting/components/common/CommonInputFields';
import { allowOnlyIntegerNumber } from '../../accounting/utils/commonFunc';
import { BiSearch } from 'react-icons/bi';
import SearchModal from '../../accounting/components/common/SearchModal';
// import errorMessageHandler from '../hooks/';

const SubCategoryCreateOrModify = ({ editItem }) => {
  const [showModal, setShowModal] = useState(false);
  const [allGlFiltered, setAllGlFiltered] = useState([]);
  const {
    MOTHER_MENU,
    SUB_CATEGORY_INFO,
    SUB_CATEGORY_MODIFY_UPDATE,
    SUB_CATEGORY_MODIFY_CREATE
  } = BREADCRUMB_TEXT.subCategoryManagement;

  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode;
  const SUB_CATEGORY_INFOS = location.state?.data;

  const onSuccess = (message) => {
    notifySuccess(message);
    // modalClose();
    // refetch();
    fnClear();
    navigate(-1);
  };
  const {
    data: categoryData,
    isLoading,
    isError,
    error,
    refetch
  } = useGET(API.CATEGORY_DROPDOWN_LIST);
  const {
    data: { data: allGL } = {},
    refetch: allGlRefetch,
    isSuccess: coaLoaded
  } = useGET2(`${API.GlCode}?getAll=true`) ?? {};
  // const temp = allGL?.map((item) => ({ ...item }));

  //  console.log(allGL)
  useEffect(() => {
    const temp = allGL?.map((item) => ({ ...item }));
    setAllGlFiltered(temp);
  }, [coaLoaded]);
  const voucherCategoryType = categoryData?.data?.map((elem) => ({
    label: elem?.name,
    value: elem?.id
  }));
  const fnClear = () => {
    if (MODE === 'update') {
      setValue('categoryId', SUB_CATEGORY_INFOS?.categoryId);
      setValue('subCategoryName', SUB_CATEGORY_INFOS?.name);
      setValue(
        'isActive',
        SUB_CATEGORY_INFOS?.status == 'InActive' ? false : true
      );
      setValue('subCategoryDescription', SUB_CATEGORY_INFOS?.description);
      setValue('accName', SUB_CATEGORY_INFOS?.accName);
      setValue('subsidiaryGl', SUB_CATEGORY_INFOS?.accountNo);
      setValue('subsidiaryGLId', SUB_CATEGORY_INFOS?.subsidiaryGLId);
    } else {
      reset();
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };
  //Create Sub Category
  const addSubCategoryEndPoint = API.ADD_SUB_CATEGORY;
  const { mutate: AddSubCategory, isLoading: addSubCategoryInProgress } =
    usePost(addSubCategoryEndPoint, onSuccess);

  //Update Category
  const updateSubCategoryEndPoint = API.UPDATE_SUB_CATEGORY;
  const { mutate: UpdateSubCategory, isLoading: updateSubCategoryInProgress } =
    usePut(updateSubCategoryEndPoint, onSuccess);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(SubCategoryManagementAddSchema),
    defaultValues: {
      isActive: false
    },
    values: {
      categoryId: SUB_CATEGORY_INFOS?.categoryId,
      subCategoryName: SUB_CATEGORY_INFOS?.name,
      subCategoryDescription: SUB_CATEGORY_INFOS?.description,
      isActive: SUB_CATEGORY_INFOS?.status == 'InActive' ? false : true,
      accName: SUB_CATEGORY_INFOS?.accName,
      subsidiaryGl: SUB_CATEGORY_INFOS?.accountNo,
      subsidiaryGLId: SUB_CATEGORY_INFOS?.subsidiaryGLId
    }
  });

  const onSubmit = (data) => {
    if (MODE === 'create') {
      const {
        chartofAccountId: subsidiaryGLId,
        isActive,
        subCategoryName: name,
        subCategoryDescription: description,
        categoryId
      } = data;
      AddSubCategory({
        name,
        description,
        isActive,
        subsidiaryGLId,
        categoryId
      });
    } else {
      let id = SUB_CATEGORY_INFOS?.id;

      const {
        subsidiaryGLId,
        isActive,
        subCategoryName: name,
        subCategoryDescription: description,
        categoryId
      } = data;
      UpdateSubCategory({
        id,
        name,
        description,
        isActive,
        subsidiaryGLId,
        categoryId
      });
    }
  };

  const fields = [
    {
      label: 'Category Name',
      name: 'categoryId',
      type: 'dropdown',
      placeholder: 'Select A Category Name',
      required: true,
      dataLabel: 'label',
      dataValue: 'value'
    },
    {
      label: 'Sub Category Name',
      name: 'subCategoryName',
      type: 'text',
      placeholder: 'Enter Sub Category Name',
      required: true
    },
    {
      label: 'Subsidiary GL',
      name: 'subsidiaryGl',
      type: 'autocomplete',
      inputDisable: true,
      options: allGlFiltered,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      placeholder: 'Enter Subsidiary GL code',
      required: true
    },
    {
      label: 'Subsidiary GL Name',
      name: 'accName',
      type: 'text',
      placeholder: 'Subsidiary GL Name',
      required: false,
      disabled: true
    },
    {
      label: 'Sub Category Description',
      name: 'subCategoryDescription',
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

    // Add more field objects for other types (daterange, select, radio, checkbox) here
  ];
  const getSelectedValueAutoCom = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value);
      });
  };
  function setCommonInputFieldValues(obj) {
    setValue('subsidiaryGl', obj?.accountNo);
    setValue('accName', obj?.accName);
    setValue('subsidiaryGLId', obj?.id);
  }
  const getSelectedValueParentGlName = (obj) => {
    if (!obj) return;
    setCommonInputFieldValues(obj);
    setValue('accTypeId', obj?.accTypeId);
    setValue('accTypeName', obj?.accTypeName);
    setValue('currencyCode', obj?.currencyCode);
    setValue('currencyInformationId', obj?.currencyInformationId);
  };

  const getItemFromParentGlTable = (obj) => {
    if (!obj) return;

    setCommonInputFieldValues(obj);
  };
  const getSelectedValueGlName = (obj) => {
    if (!obj) return;
    setValue(`accountNo`, obj?.accountNo);
    setValue(`accName`, obj?.accName);
    setValue(`chartofAccountId`, obj?.id);
    setValue(`currentBalance`, obj?.currentBalance);
    setValue(`currentAccTypeId`, obj?.accTypeId);
  };
  return (
    <>
      <PageTitle
        motherMenu={`${MOTHER_MENU}`}
        activeMenu={SUB_CATEGORY_INFO}
        isBack
        subMenus={[
          MODE === 'update'
            ? SUB_CATEGORY_MODIFY_UPDATE
            : SUB_CATEGORY_MODIFY_CREATE
        ]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {MODE === 'update'
                  ? SUB_CATEGORY_MODIFY_UPDATE
                  : SUB_CATEGORY_MODIFY_CREATE}{' '}
                Sub Category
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
                            {...(field?.name === 'accountNo'
                              ? { getSelectedValue: getSelectedValueAutoCom }
                              : field?.name === 'accParent'
                                ? {
                                    asyncOptionsUrl:
                                      API.ChartOfParentAccountGetByGLCodeAndTypeId +
                                      `?isActive=true&glCode=`,
                                    getSelectedValue:
                                      getSelectedValueParentGlName
                                  }
                                : field?.name === 'categoryId'
                                  ? {
                                      options: voucherCategoryType
                                    }
                                  : field?.name === 'subsidiaryGl'
                                    ? {
                                        options: allGlFiltered,
                                        getSelectedValue: (obj) => {
                                          getSelectedValueGlName(obj);
                                        }
                                      }
                                    : null)}
                          />
                          {field?.name === 'accParent' ||
                            (field?.name == 'subsidiaryGl' && (
                              <Button
                                className="position-absolute top-0 p-2"
                                variant="outline-success"
                                style={{ right: 0 }}>
                                <BiSearch
                                  size={25}
                                  onClick={() => {
                                    setShowModal(true);
                                  }}
                                />
                              </Button>
                            ))}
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
                      addSubCategoryInProgress || updateSubCategoryInProgress
                    }>
                    Reset
                  </button>

                  <button
                    type="submit"
                    className="btn btn-success"
                    disabled={
                      addSubCategoryInProgress || updateSubCategoryInProgress
                    }>
                    {MODE === 'create' ? 'Save' : 'Update'}
                  </button>
                </div>
              </form>
              <SearchModal
                show={showModal}
                onClose={handleCloseModal}
                size={'lg'}
                criteria={'p'}
                getItemFromParentGlTable={getItemFromParentGlTable}
                status={true}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SubCategoryCreateOrModify;

