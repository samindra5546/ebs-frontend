import React, { useMemo, useRef, useState } from 'react';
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
import { API } from '../../api/endpoints';
import { useForm, useWatch } from 'react-hook-form';
import useGET from '../../hooks/use-get.hook';
import CommonInputFields from '../../components/common/CommonInputFields';
import usePut from '../../hooks/use-put.hook';
// import useIsSearching from '../../hooks/useIsSearching';
// import { notifyError } from '../../utils/customToast';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { notifySuccess, notifyWarning } from '../../utils/customToast';

const PartyTypeSetup = () => {
  const { CONFIG_TITLE_TXT, PARTY_TYPE_SETUP } = BREADCRUMB_TEXT.config;

  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const [isAdd, setIsAdd] = useState(false);

  // const [searchLayout, setSearchLayout] = useState(false);
  // const [searchValues, setSearchValues] = useState({});
  // const [page, setPage] = useState(1);
  // const [size, setSize] = useState(20);

  // const isSearching = useIsSearching(searchValues);

  const {
    RECON_GL_FOR_DD,
    Control_Acc_DD,
    PartyTypewiseReconGLMapping,
    PartyTypewiseChartOfAccounts
  } = API;

  const { data, isLoading, refetch } = useGET(
    PartyTypewiseChartOfAccounts,
    // searchValues,
    null,
    hasViewPermission
  );

  // console.log(data?.data)

  const tableData = useMemo(() => {
    return [
      {
        partyType: 'Vendor',
        accounts: data?.data?.Vendor
      },
      {
        partyType: 'Customer',
        accounts: data?.data?.Customer
      },
      {
        partyType: 'GL',
        accounts: data?.data?.GL
      },
      {
        partyType: 'Bank',
        accounts: data?.data?.Bank
      }
    ];
  }, [data]);

  const validationSchema = yup
    .object()
    .shape({
      reconGLFor: yup.string().required('Type is required'),
      controlAccounts: yup.array().min(1, 'At Least A GL is required')
    })
    .required();

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema)
  });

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
    multiSelectClearAllRef.current?.clearAll();
  };

  const columns = [
    {
      header: 'Party Type',
      accessorKey: 'partyType',
      size: 50,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false
    },
    {
      header: 'Mapped Accounts',
      accessorKey: 'accounts',
      size: 500,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
      cell: ({ getValue }) => {
        const accounts = getValue() || [];

        return (
          <div className="d-flex flex-wrap gap-1">
            {accounts?.map((acc) => (
              <span
                key={acc?.code}
                className="badge rounded-pill border-2"
                style={{
                  background: acc?.isEditable ? '#dbdd79' : '#f5f5f5',
                  color: '#000'
                }}>
                {acc?.name} ({acc?.code})
              </span>
            ))}
          </div>
        );
      }
    }
  ];

  const { data: { data: ReconGLForDD = [] } = {} } = useGET(RECON_GL_FOR_DD);

  const selectedReconGlFor = useWatch({ control, name: 'reconGLFor' });
  const { data: { data: ControlAccDD = [] } = {}, isLoading: allGlsLoading } =
    useGET(
      `${Control_Acc_DD}?reconGlId=${selectedReconGlFor}`,
      null,
      !!selectedReconGlFor
    );

  const GLDropDown =
    ControlAccDD?.map((item) => ({
      name: `${item?.name} (${item?.code})`,
      id: item?.id?.toString(),
      isDisabled: !item?.isEditable,
      isReconGL: item?.isReconGL
    })) || [];

  const multiSelectClearAllRef = useRef(null);

  const fields = [
    {
      label: 'Party Type',
      name: 'reconGLFor',
      type: 'searchableDropdown',
      options: ReconGLForDD,
      isRequired: true,
      isClearable: true
    },
    {
      label: 'Control Account (GL)',
      name: 'controlAccounts',
      type: 'accCustomSearchableMultiselectDropdown',
      options: GLDropDown?.length > 0 ? GLDropDown : [],
      isRequired: true
    }
  ];

  const searchFields = [
    {
      label: 'Party Type',
      name: 'reconGLFor',
      type: 'searchableDropdown',
      options: ReconGLForDD,
      isRequired: true,
      isClearable: true
    }
  ];

  const { mutate: updateMap, isLoading: updateInProgress } = usePut(
    PartyTypewiseReconGLMapping,
    onSuccess
  );

  const prepareFinalData = (initialArr = [], finalArr = []) => {
    const filterSelectable = (arr = []) =>
      arr.filter((item) => !item?.isDisabled);

    const cleanInitial = filterSelectable(initialArr);
    const cleanFinal = filterSelectable(finalArr);

    const initialMap = new Map(cleanInitial.map((item) => [item?.id, item]));
    const finalMap = new Map(cleanFinal.map((item) => [item?.id, item]));

    const addedItems = Array.from(finalMap.values())
      .filter((item) => !initialMap.has(item?.id))
      .map((item) => ({
        id: null,
        reconGlId: item?.id,
        reconGLFor: selectedReconGlFor
      }));

    const deletedItems = Array.from(initialMap.values())
      .filter((item) => !finalMap.has(item?.id))
      .map((item) => ({
        id: item?.id,
        reconGlId: item?.id,
        reconGLFor: selectedReconGlFor
      }));

    return {
      addedItems,
      deletedItems
    };
  };

  const onSubmit = (data) => {
    // console.log(data);

    const initiallySelectedItems =
      GLDropDown?.filter((item) => !!item?.isReconGL) || [];

    const formData = prepareFinalData(
      initiallySelectedItems,
      data?.controlAccounts,
      data?.reconGlId
    );

    // console.log(formData);

    if (
      formData?.addedItems?.length === 0 &&
      formData?.deletedItems?.length === 0
    ) {
      notifyWarning('No changes to submit!');
    } else updateMap(formData);
  };

  const getSelectedValue = (selectedOptions, fieldName) => {
    if (fieldName === 'controlAccounts') {
      // const selectedGLIds = selectedOption?.map((option) => option.id) || [];
      setValue(fieldName, selectedOptions);
    }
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
          // setSearchLayout={setSearchLayout}
          // searchlayout={searchLayout}
          refetch={refetch}
          disabledFilter={true}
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
                      // onChangeHandler: handleDropdownChange,
                      optionMaxWidth: '400px'
                    })}
                    {...(field?.type ===
                      'accCustomSearchableMultiselectDropdown' && {
                      propOptions:
                        field?.options?.length > 0 ? field?.options : [],
                      ref: multiSelectClearAllRef,
                      isLoading: selectedReconGlFor ? allGlsLoading : false,
                      onChangeCustom: (data) =>
                        getSelectedValue(data, field?.name),
                      preselectedIds:
                        GLDropDown?.filter((field) => !!field?.isReconGL)?.map(
                          (field) => field?.id
                        ) || [],
                      isAllPreselected: false,
                      showDisabledCount: true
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
        {/* {searchLayout && hasViewPermission && (
          <CommonFilterFields
            fields={searchFields}
            getSearchFieldsValue={setSearchValues}
            searchValues={searchValues}
            refetch={refetch}
            customQuery="&isReconGL=true&reconGLFor=vendor"
          />
        )} */}

        <div className="card-body">
          {hasViewPermission ? (
            <DataTable
              columns={columns}
              data={tableData}
              // page={page}
              // size={size}
              // setPage={setPage}
              // setSize={setSize}
              // totalPages={data?.data?.totalPages}
              // totalRecords={data?.data?.totalRecords}
              canPaginate={false}
              isLoading={isLoading}
              isHeaderSticky={true}
              showTableTools={false}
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
