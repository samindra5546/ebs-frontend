import React, { useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import useAccessPermission from '../../hooks/useAccessPermission';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import DataTable from '../../components/common/DataTable/DataTable';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import { Button, Col, Row } from 'react-bootstrap';
import CommonModal from '../../components/common/CommonModal';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { FORM_TEXTS } from '../../utils/formText';
import useIsSearching from '../../hooks/useIsSearching';
import { API } from '../../api/endpoints';
import { useForm } from 'react-hook-form';
import useGET from '../../hooks/use-get.hook';
import CommonInputFields from '../../components/common/CommonInputFields';

const PartyTypeSetup = () => {
  const { CONFIG_TITLE_TXT, PARTY_TYPE_SETUP } = BREADCRUMB_TEXT.config;

  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const [isAdd, setIsAdd] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);

  const { RECON_GL_FOR_DD } = API;

  const { data, isLoading, refetch } = useGET(
    API.SUPPLIER_RECON_GL_MAP_LIST + // will be changed
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { errors }
  } = useForm({});

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    resetFormHandler();
  };

  const resetFormHandler = () => {
    reset();
    // setSelected([]);
  };

  const columns = [
    {
      id: 'sl',
      header: 'SL',
      size: 50,
      enableSorting: false,
      enableGlobalFilter: false,
      cell: ({ row }) => row.index + 1 + size * (page - 1)
    },
    {
      header: 'Supplier Name',
      accessorKey: 'supplierName',
      filterFn: 'customFilter'
    },
    {
      header: 'Recon GL Number',
      accessorKey: 'reconGlNo',
      filterFn: 'customFilter'
    },
    {
      header: 'Recon GL Name',
      accessorKey: 'reconGlName',
      filterFn: 'customFilter'
    }
  ];

  const { data: ReconGLForDD } = useGET(RECON_GL_FOR_DD);

  const fields = [
    {
      label: 'Party Type',
      name: 'voucherCategoryId',
      type: 'searchableDropdown',
      options: [],
      isRequired: true,
      isClearable: true
    },
    {
      label: 'Control Account (GL)',
      name: 'chartofAccountId',
      type: 'accCustomSearchableMultiselectDropdown',
      options: [],
      isRequired: true
    }
  ];

  const searchFields = [
    {
      label: 'Supplier Name',
      name: 'supplierName',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Recon-GL Number',
      name: 'rId',
      placeholder: 'Enter Account Number',
      type: 'autocomplete',
      inputDisable: true,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      required: true,
      onPasteAutoFill: true,
      asyncOptionsUrl: `${API.GlCode}?isActive=true&isReconGL=true&reconGLFor=vendor&glCode=`
    },
    {
      label: 'Recon-GL Name',
      name: 'reconGlName',
      type: 'text',
      disabled: true
    }
  ];

  const onSubmit = (data) => {
    console.log(data);
  };

  const handleDropdownChange = (data) => {
    console.log(data);
  };

  return (
    <>
      <AccPageTitle
        activeMenu={PARTY_TYPE_SETUP}
        motherMenu={CONFIG_TITLE_TXT}
      />

      <div className="card">
        <CommonCardHeader
          title={'Party Management'}
          handleAdd={handleAddBtn}
          handleClose={modalClose}
          setSearchLayout={setSearchLayout}
          searchlayout={searchLayout}
          refetch={refetch}
          disabledFilter={!hasViewPermission}
          disabledAdd={!hasAddPermission}
        />

        {/*...................... Modal Form ......................*/}
        {isAdd && (hasAddPermission || hasUpdatePermission) && (
          <CommonModal
            show={true}
            showCloseButton
            title="Add Party Type"
            onClose={modalClose}
            size={'lg'}>
            <form action="#" method="post" onSubmit={handleSubmit(onSubmit)}>
              {fields?.map((field) => (
                <div key={field?.name}>
                  <CommonInputFields
                    type={field?.type}
                    name={field?.name}
                    label={field?.label}
                    // placeholder={field?.placeholder}
                    // disabled={field?.disabled}
                    required={field?.isRequired}
                    errors={errors}
                    control={control}
                    {...(field?.type === 'searchableDropdown' && {
                      dataLabel: field?.dataLabel,
                      dataValue: field?.dataValue,
                      options: field?.options,
                      onChangeHandler: handleDropdownChange,
                      optionMaxWidth: '400px'
                    })}
                  />
                </div>
              ))}

              <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
                <Button
                  type="reset"
                  variant="danger"
                  onClick={resetFormHandler}
                  // disabled={addInProgress }
                >
                  {FORM_TEXTS.CLEAR}
                </Button>

                <Button
                  type="submit"
                  variant="success"
                  // disabled={addInProgress }
                >
                  {FORM_TEXTS.SUBMIT}
                </Button>
              </div>
            </form>
          </CommonModal>
        )}

        {/*...................... Filter Component  ......................*/}
        {searchLayout && hasViewPermission && (
          <CommonFilterFields
            fields={searchFields}
            getSearchFieldsValue={setSearchValues}
            searchValues={searchValues}
            refetch={refetch}
            customQuery="&isReconGL=true&reconGLFor=vendor"
          />
        )}

        <div className="card-body">
          {hasViewPermission ? (
            <DataTable
              columns={columns}
              data={data?.data?.data ?? []}
              page={page}
              size={size}
              setPage={setPage}
              setSize={setSize}
              isLoading={isLoading}
              totalPages={data?.data?.totalPages}
              totalRecords={data?.data?.totalRecords}
              isHeaderSticky={true}
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </>
  );
};

export default PartyTypeSetup;
