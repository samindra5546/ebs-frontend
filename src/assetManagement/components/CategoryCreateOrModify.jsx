import React, { useState } from 'react';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../Utils/breadcrumbText';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { notifySuccess } from '../../flight/components/SharedLayouts/Toaster';
import { useNavigate, useLocation } from 'react-router-dom';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import CategoryManagementAddSchema from '../components/centralConfiguration/categoryManagementAddSchema';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
//CRUD HOOKS
import { API } from '../api/endPoint';
import usePost from '../hooks/use-post.hook';
import usePut from '../hooks/use-put.hook';
import useGET from '../hooks/use-get.hook';
import Swal from 'sweetalert2';
import { Button, Col } from 'react-bootstrap';
import CommonInputFields from '../../accounting/components/common/CommonInputFields';
import { BiSearch } from 'react-icons/bi';
import SearchModal from '../../accounting/components/common/SearchModal';
// import errorMessageHandler from '../hooks/';

const CategoryCreateOrModify = ({editItem}) => {
  const [showModal, setShowModal] = useState(false);
  const {
    MOTHER_MENU,
    CATEGORY_INFO,
    CATEGORY_MODIFY_UPDATE,
    CATEGORY_MODIFY_CREATE
  } = BREADCRUMB_TEXT.categoryManagement;

  const navigate = useNavigate();
  const location = useLocation();

  const MODE = location.state?.mode;
  const CATEGORY_INFOS = location.state?.data;

  const onSuccess = (message) => {
    notifySuccess(message);
    // modalClose();
    // refetch();
    fnClear();
    navigate(-1);
  };

  const fnClear = () => {
    if (MODE === 'update') {
      setValue('bankName', CATEGORY_INFOS?.bankName);
      setValue('branchName', BRANCH_INFO?.branchName);
      setValue('email', BRANCH_INFO?.email);
      setValue('fax', BRANCH_INFO?.fax);
    } else {
      reset();
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };
  //Create Category
  const addCategoryEndPoint = API.ADD_CATEGORY;
  const { mutate: AddCategory, isLoading: addCategoryInProgress } = usePost(
    addCategoryEndPoint,
    onSuccess
  );

  //Update Category
  const updateCategoryEndPoint = API.UPDATE_CATEGORY;
  const { mutate: UpdateCategory, isLoading: updateCategoryInProgress } =
    usePut(updateCategoryEndPoint, onSuccess);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(CategoryManagementAddSchema),
    defaultValues: {
      isActive: false
    },
    values: {
      categoryName: CATEGORY_INFOS?.name,
      accParent: CATEGORY_INFOS?.parentGLId,
      categoryDescription: CATEGORY_INFOS?.description,
      isActive: CATEGORY_INFOS?.status
    }
  });

  const onSubmit = (data) => {
    const {
      accTypeId: parentGLId,
      isActive,
      categoryName: name,
      categoryDescription: description
    } = data;

    if (MODE === 'create')
      AddCategory({ name, description, isActive, parentGLId });
    else {
      data.id = CATEGORY_INFOS?.id;
      UpdateCategory(data);
    }
  };
  const handleKeyPress = (event) => {
    const inputChar = String.fromCharCode(event.charCode);
    const regex = /^[A-Za-z\s]+$/; // Allow letters (A-Z, a-z) and space

    if (!regex.test(inputChar)) {
      event.preventDefault(); // Prevent input of other characters
    }
  };
  const fields = [
    {
      label: 'Category Name',
      name: 'categoryName',
      type: 'text',
      placeholder: 'Enter Category Name',
      required: true
    },
    {
      label: 'Parent GL code',
      name: 'accParent',
      type: 'autocomplete',
      inputDisable: true,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      placeholder: 'Enter Parent GL code',
      required: true
    },
    {
      label: 'Parent GL Name',
      name: 'accParentName',
      type: 'text',
      placeholder: 'Parent GL Name',
      required: false,
      disabled: true
    },
    {
      label: 'Status',
      name: 'isActive',
      placeholder: 'Check Status',
      type: 'status'
    },
    {
      label: 'Category Description',
      name: 'categoryDescription',
      type: 'textarea',
      placeholder: 'Enter description',
      style: { minHeight: '100px' },
      required: true
    },
    

    // Add more field objects for other types (daterange, select, radio, checkbox) here
  ];
  const getSelectedValueAutoCom = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value);
      });
  };
  function setCommonInputFieldValues(obj) {
    setValue('accParent', obj?.accountNo);
    setValue('accParentName', obj?.accName);
    setValue('accParentId', obj?.id);
    setValue('accLevel', obj?.accLevel ? parseInt(obj?.accLevel) + 1 : 1);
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

    setEditFn(null);

    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, value);
      });

    setCommonInputFieldValues(obj);
    setValue('accName', '');
    setValue('accountNo', '');
  };

  return (
    <>
      <PageTitle
        motherMenu={`${MOTHER_MENU}`}
        activeMenu={CATEGORY_INFO}
        isBack
        subMenus={[
          MODE === 'update' ? CATEGORY_MODIFY_UPDATE : CATEGORY_MODIFY_CREATE
        ]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {MODE === 'update'
                  ? CATEGORY_MODIFY_UPDATE
                  : CATEGORY_MODIFY_CREATE}{' '}
                Category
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
                              : field?.name === 'accParent' &&
                              editItem?.accTypeId &&
                              editItem?.currencyInformationId
                            ? {
                                asyncOptionsUrl:
                                  API.ChartOfParentAccountGetByGLCodeAndTypeId +
                                  `?isActive=true&typeId=${editItem?.accTypeId}&currencyInformationId=${editItem?.currencyInformationId}&glCode=`,
                                getSelectedValue: getSelectedValueParentGlName
                              }
                            : field?.name === 'accParent'
                              ? {
                                  asyncOptionsUrl:
                                    API.ChartOfParentAccountGetByGLCodeAndTypeId +
                                    `?isActive=true&glCode=`,
                                  getSelectedValue: getSelectedValueParentGlName
                                }
                              : null)}
                          />
                          {field?.name === 'accParent' && (
                            <Button
                              className="position-absolute top-0 p-2"
                              variant="outline-primary"
                              style={{ right: 0 }}>
                              <BiSearch
                                size={25}
                                onClick={() => {
                                  setShowModal(true);
                                }}
                              />
                            </Button>
                          )}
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
                      addCategoryInProgress || updateCategoryInProgress
                    }                  >
                    Reset
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      addCategoryInProgress || updateCategoryInProgress
                    }
                    >
                    {MODE === 'create' ? 'Save' : 'Update'}
                  </button>
                </div>
                <SearchModal
                  show={showModal}
                  onClose={handleCloseModal}
                  size={'lg'}
                  criteria={'p'}
                  getItemFromParentGlTable={getItemFromParentGlTable}
                  status={true}
                />
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoryCreateOrModify;

