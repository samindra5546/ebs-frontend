import React, { useEffect, useRef, useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import useAccessPermission from '../../hooks/useAccessPermission';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';
import { useForm } from 'react-hook-form';
import { Row, Button, Col } from 'react-bootstrap';
import CommonInputFields from '../../components/common/CommonInputFields';
import { FORM_TEXTS } from '../../utils/formText';
import authAxiosInstance from '../../utils/authAxiosInstance';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

const VoucherTypeWiseGLMapping = () => {
  const { CONFIG_TITLE_TXT, VOUCHER_TYPE_WISE_GL_MAPPING } =
    BREADCRUMB_TEXT.glModule;

  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const multiSelectClearAllRef = useRef(null);

  const [addBtn, setAddBtn] = useState();
  const [availableRoles, setAvailableRoles] = useState([]);

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    // resolver: yupResolver(CurrencyValidationSchema),
    defaultValues: {}
  });

  const handleReset = () => {
    reset();
    multiSelectClearAllRef.current?.clearAll();
  };

  const onSubmit = (data) => {
    console.log('Form Data:', data);
  };

  const { data: { data: allGls = [] } = {} } = useGET(
    `${API.GlCode}?&getAll=true&isActive=true`
  );

  const GLDropDown =
    allGls?.map((item) => ({
      name: `${item?.accName} (${item?.accountNo})`,
      id: item?.id?.toString()
    })) || [];

  const { data: { data: voucherTypes = [] } = {} } = useGET(
    API.DOCUMENT_TYPES_DD
  );

  const { data: { data: usersData = [] } = {} } = useGET(
    API.GetDropdownForUsers
  );

  const userDropDown =
    usersData?.map((item) => ({
      name: item?.name,
      id: item?.id?.toString()
    })) || [];

  const fetchExistingRoles = async () => {
    try {
      const response = await authAxiosInstance.get(
        `/api/Role/DropdownForRoles`
      );
      const allRoles = response?.data?.data;
      setAvailableRoles(allRoles?.length > 0 ? allRoles : []);
    } catch (error) {
      console.error('Error fetching existing roles:', error);
    }
  };

  useEffect(() => {
    fetchExistingRoles();
  }, []);

  const getSelectedValue = (selectedOption) => {
    console.log('Selected Option:', selectedOption); // for multiselect  will have array of selected options
  };

  const fields = [
    {
      label: 'Voucher Type',
      name: 'voucherCategoryId',
      type: 'searchableDropdown',
      options: voucherTypes,
      isRequired: true
    },
    {
      label: 'Select GL Account',
      name: 'chartofAccountId',
      type: 'accCustomSearchableMultiselectDropdown',
      options: GLDropDown,
      isRequired: true
    },
    {
      label: 'Role',
      name: 'roleId',
      type: 'searchableDropdown',
      options: availableRoles,
      isRequired: false
    },
    {
      label: 'User',
      name: 'userId',
      type: 'searchableDropdown',
      options: userDropDown,
      isRequired: false
    }
  ];

  return (
    <>
      <AccPageTitle
        activeMenu={VOUCHER_TYPE_WISE_GL_MAPPING}
        motherMenu={CONFIG_TITLE_TXT}
      />

      <div className="card">
        <CommonCardHeader
          title={'Add Mapping'}
          handleAdd={handleAddBtn}
          handleClose={handleCloseBtn}
          //   setSearchLayout={setSearchLayout}
          //   searchlayout={searchLayout}
          disabledFilter
          addbtn={addBtn}
          disabledAdd={!hasAddPermission}
          //   handleExport={handleExport}
          //   enableExport={hasDownloadPermission}
          //   excelIsLoading={excelLoading}
        />

        {addBtn && (hasAddPermission || hasUpdatePermission) && (
          <div className="mt-3 p-3">
            <form onSubmit={handleSubmit(onSubmit)}>
              <Row>
                {fields.map((item) => (
                  <Col lg={4} md={6} sm={12} key={item?.name}>
                    <CommonInputFields
                      label={item?.label}
                      name={item?.name}
                      placeholder={item?.placeholder}
                      required={item?.isRequired}
                      disabled={item?.isDisabled}
                      type={item?.type}
                      control={control}
                      errors={errors}
                      floatingLabel
                      {...(item?.type === 'searchableDropdown' && {
                        options: item?.options,
                        onChangeHandler: getSelectedValue,
                        optionMaxWidth: '500px',
                        isClearable: true
                      })}
                      {...(item?.type ===
                        'accCustomSearchableMultiselectDropdown' && {
                        propOptions:
                          item?.options?.length > 0 ? item?.options : [],
                        ref: multiSelectClearAllRef,
                        dataValue: 'id',
                        dataLabel: 'name',
                        // isLoading: !!selectedReconGlId && customerGlLoading,
                        onChangeCustom: getSelectedValue
                        // preselectedIds:
                        //   customerGLlist
                        //     ?.filter((item) => !!item?.mapId)
                        //     ?.map((item) => item?.value) || [],
                        // isAllPreselected: false,
                        // showDisabledCount: true
                      })}
                    />
                  </Col>
                ))}

                <div className="d-flex align-items-center justify-content-center gap-3">
                  <Button
                    variant="danger"
                    onClick={handleReset}
                    // disabled={!isDirty}
                  >
                    {CRUD_ACTION_TYPE.UPDATE
                      ? FORM_TEXTS.RESET
                      : FORM_TEXTS.CLEAR}
                  </Button>

                  <Button
                    type="submit"
                    variant="success"
                    //   disabled={!isDirty}
                  >
                    {FORM_TEXTS.SUBMIT}
                  </Button>
                </div>
              </Row>
            </form>
          </div>
        )}

        {/* <div className="card-body">
          {hasViewPermission ? (
            <CommonTable
              headings={headings}
              data={data?.data}
              isLoading={isLoading}
              actionIcons={actionIcons}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={refetch}
            />
          ) : (
            <UnauthorizedError />
          )}
        </div> */}
      </div>
    </>
  );
};

export default VoucherTypeWiseGLMapping;
