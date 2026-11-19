// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import { MdClose } from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { postingKeyTypes } from '@accounting/utils/constants';
import { notifySuccess, notifyWarning } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';
import { buildReconGlMapUrl, toGroupIds } from '@accounting/utils/reconGlMap';
import styles from '@accounting/pages/chequeManagement/common.module.css';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { getActiveBranch } from '@/utilities/localStorage';

const CustomerReconGLconfig = () => {
  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const { CUSTOMER_RECON_TITLE_TEXT, TITLE_TEXT, CUSTOMER_RECON_LIST } =
    BREADCRUMB_TEXT.accReceivable;

  const multiSelectClearAllRef = useRef(null);

  const [isAdd, setIsAdd] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);
  const activeBranch = getActiveBranch();

  const apiSearchValues = useMemo(() => {
    const { rId, reconGlName, ...rest } = searchValues ?? {};
    return rest;
  }, [searchValues]);

  const columns = useMemo(
    () => [
      {
        id: 'sl',
        header: 'SL',
        size: 50,
        enableSorting: false,
        enableGlobalFilter: false,
        cell: ({ row }) => row.index + 1 + size * (page - 1)
      },
      {
        header: 'Customer Name',
        accessorKey: 'customerName',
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
    ],
    [page, size]
  );

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  // "Recon-GL Number" (`rId`/`reconGlId`/`reconGlName`) is an `autocomplete`
  // field whose own clear path is broken (typing/backspacing never writes
  // back to the form, see CommonInputFields.jsx's AutoComplete), so a
  // previously-picked recon GL kept silently filtering the list even after
  // the field looked empty. Reset the whole search state whenever the filter
  // panel is closed, so reopening it - and the list itself - both start clean
  // rather than carrying a stale selection forward.
  const handleSearchLayoutChange = (isOpen) => {
    setSearchLayout(isOpen);
    if (!isOpen) setSearchValues({});
  };

  const modalClose = () => {
    setIsAdd(false);
    resetFormHandler();
  };

  const resetFormHandler = () => {
    reset();
    setSelected([]);
    multiSelectClearAllRef.current?.clearAll();
  };

  const initialValues = {
    reconGlId: '',
    // Group option objects from the multi-select (one or more).
    groupIds: []
  };

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: initialValues,
    values: initialValues
  });

  const selectedReconGlId = useWatch({ control, name: 'reconGlId' });
  const selectedGroups = useWatch({ control, name: 'groupIds' });
  const selectedGroupIds = useMemo(
    () => toGroupIds(selectedGroups),
    [selectedGroups]
  );
  const hasMapScope = Boolean(selectedReconGlId) && selectedGroupIds.length > 0;

  // The customer list belongs to a Recon GL + Groups pair, so a new Recon GL
  // starts over at Group.
  const handleReconGlChange = () => setValue('groupIds', []);

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  //add customer recon GL
  const customerReconGLAdd = API.CUSTOMER_RECON_GL_ADD;
  const { mutate, isLoading: addInProgress } = usePost(
    customerReconGLAdd,
    onSuccess
  );

  const prepareFinalData = (initialArr, finalArr, reconGlId) => {
    const filterSelectable = (arr = []) =>
      arr.filter((item) => !item?.isDisabled);

    const cleanInitial = filterSelectable(initialArr);
    const cleanFinal = filterSelectable(finalArr);

    const initialMap = new Map(cleanInitial.map((item) => [item.value, item]));
    const finalMap = new Map(cleanFinal.map((item) => [item.value, item]));

    const addedItems = Array.from(finalMap.values())
      .filter((item) => !initialMap.has(item.value))
      .map((item) => ({ customerId: item?.value, reconGlId: reconGlId }));

    const deletedItems = Array.from(initialMap.values())
      .filter((item) => !finalMap.has(item.value))
      .map((item) => ({
        customerId: item?.value,
        id: item?.mapId,
        reconGlId: reconGlId
      }));
    return {
      addedItems,
      deletedItems
    };
  };

  const onSubmit = (data) => {
    // if (selected?.length === 0) {
    //   notifyWarning('Empty Selection!');
    //   return;
    // }

    const formData = prepareFinalData(
      initialSelectedItems,
      selected,
      data?.reconGlId
    );

    // console.log(formData)

    if (
      formData?.addedItems?.length === 0 &&
      formData?.deletedItems?.length === 0
    ) {
      notifyWarning('No changes to submit!');
    } else mutate(formData);
  };

  const { data, isLoading, refetch } = useGET(
    API.CUSTOMER_RECON_GL_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    apiSearchValues,
    hasViewPermission
  );

  const { data: reconGLList } = useGET(
    `${API.SP_CODE_DD}`,
    {
      reconGLFor: 2,
      branchIds: activeBranch?.branchId ?? null
    },
    isAdd || searchLayout ? true : false
  );

  const sanitizedReconList = reconGLList?.data?.map((data) => ({
    ...data,
    name: `(${data?.code}) ${data?.name}`
  }));


  const handleSearchFieldsValue = (values) => {
    const selectedReconGl = reconGLList?.data?.find(
      (item) => String(item?.id) === String(values?.reconGlId)
    );

    setSearchValues(
      selectedReconGl
        ? {
            ...values,
            rId: selectedReconGl?.code,
            reconGlName: selectedReconGl?.name
          }
        : values
    );
  };

  const { data: { data: groupOptions = [] } = {} } = useGET(
    API.PARTNER_GROUP_DROPDOWN,
    { partnerType: postingKeyTypes.Customer },
    isAdd
  );

  // Nothing is fetched on picking the Recon GL - the customer list loads only
  // once at least one Group is chosen as well.
  const {
    data: CustomerReconData,
    isLoading: customerGlLoading,
    isSuccess
  } = useGET(
    buildReconGlMapUrl(API.CUSTOMER_RECON_GL_MAP, {
      reconGlId: selectedReconGlId,
      groupIds: selectedGroupIds
    }),
    null,
    hasMapScope
  );

  //transformed data
  const customerGLlist = CustomerReconData?.data?.customers?.map((item) => {
    const option = {
      label: `${item?.name} (${item?.code})`,
      value: item?.id,
      isDisabled: item?.customerReconGlMap?.isEditable === false,
      mapId: item?.customerReconGlMap?.id ?? null
    };
    return option;
  });

  const fields = useMemo(
    () => [
      {
        label: 'Recon GL',
        name: 'reconGlId',
        type: 'searchableDropdown',
        options: sanitizedReconList,
        onChangeHandler: handleReconGlChange
      },
      {
        label: 'Group',
        name: 'groupIds',
        type: 'searchableDropdown',
        isMulti: true,
        options: groupOptions,
        labelKey: 'name',
        valueKey: 'id',
        // Locked until a Recon GL is picked, rather than left looking empty.
        readOnly: !selectedReconGlId,
        placeholder: selectedReconGlId
          ? 'Select one or more Groups'
          : 'Select a Recon GL first'
      },
      {
        label: 'Customer',
        name: 'customerIds',
        type: 'accCustomSearchableMultiselectDropdown',
        options: customerGLlist
      }
    ],
    [sanitizedReconList, groupOptions, selectedReconGlId, customerGLlist]
  );

  const [selected, setSelected] = useState([]);
  const [initialSelectedItems, setInitialSelectedItems] = useState([]);

  useEffect(() => {
    const selectedCustomers = CustomerReconData?.data?.customers
      ?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id,
        isSelected: !!item?.customerReconGlMap?.id,
        isDisabled: item?.customerReconGlMap?.isEditable === false,
        mapId: item?.customerReconGlMap?.id
      }))
      ?.filter((item) => item?.isSelected === true);

    setSelected(selectedCustomers?.length > 0 ? selectedCustomers : []);
    setInitialSelectedItems(
      selectedCustomers?.length > 0 ? selectedCustomers : []
    );
  }, [isSuccess, CustomerReconData]);

  const handleSelection = (data) => {
    setSelected(data);
  };

  const searchFields = [
    {
      label: 'Customer Name',
      name: 'customerName',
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
      asyncOptionsUrl: `${API.GlCode}?isActive=true&isReconGL=true&reconGLFor=customer&glCode=`
    },
    {
      label: 'Recon-GL Name',
      name: 'reconGlName',
      type: 'text',
      disabled: true
    }
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={CUSTOMER_RECON_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={CUSTOMER_RECON_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={handleSearchLayoutChange}
              searchlayout={searchLayout}
              //refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div className="form-validation">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="d-flex justify-content-between">
                      <h3 className="mb-3">{`Modify Customer Recon GL`}</h3>
                      <div
                        onClick={modalClose}
                        className={styles.hoverEffectPointer}>
                        <MdClose size={20} />
                      </div>
                    </div>

                    {/* --- form body --- */}
                    <Row>
                      {fields?.map((field) => (
                        <Col
                          key={field?.name}
                          xs={12}
                          // The shared multiselect has no `disabled` prop, so
                          // it is locked from here until a Group is picked:
                          // no clicks, greyed, not-allowed cursor.
                          {...(field?.type ===
                            'accCustomSearchableMultiselectDropdown' &&
                            !hasMapScope && {
                              'aria-disabled': true,
                              style: {
                                pointerEvents: 'none',
                                opacity: 0.6,
                                cursor: 'not-allowed'
                              }
                            })}>
                          <CommonInputFields
                            key={
                              field?.type ===
                              'accCustomSearchableMultiselectDropdown'
                                ? `customer-${selectedReconGlId}-${selectedGroupIds.join(',')}`
                                : `customer-${selectedReconGlId}`
                            }
                            type={field?.type}
                            name={field?.name}
                            label={field?.label}
                            placeholder={field?.placeholder}
                            disabled={field?.disabled}
                            errors={errors}
                            control={control}
                            floatingLabel
                            {...(field?.type === 'searchableDropdown' && {
                              isMulti: field?.isMulti,
                              dataLabel: field?.dataLabel,
                              dataValue: field?.dataValue,
                              labelKey: field?.labelKey,
                              valueKey: field?.valueKey,
                              options: field?.options,
                              readOnly: field?.readOnly,
                              onChangeHandler: field?.onChangeHandler,
                              isClearable: true,
                              optionMaxWidth: '400px'
                            })}
                            {...(field?.type ===
                              'accCustomSearchableMultiselectDropdown' && {
                              propOptions:
                                field?.options?.length > 0
                                  ? field?.options
                                  : [],
                              ref: multiSelectClearAllRef,
                              dataValue: 'value',
                              dataLabel: 'label',
                              isLoading:
                                !!selectedReconGlId && customerGlLoading,
                              // Stays locked until a Group is picked - the list
                              // only loads for a Recon GL + Groups pair.
                              disabled: !hasMapScope,
                              onChangeCustom: handleSelection,
                              preselectedIds:
                                customerGLlist
                                  ?.filter((item) => !!item?.mapId)
                                  ?.map((item) => item?.value) || [],
                              isAllPreselected: false,
                              showDisabledCount: true
                            })}
                          />
                        </Col>
                      ))}
                    </Row>

                    {/* --- buttons --- */}
                    <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
                      <Button
                        type="reset"
                        variant="danger"
                        onClick={resetFormHandler}
                        disabled={addInProgress || !isDirty}>
                        {FORM_TEXTS.CLEAR}
                      </Button>

                      <Button
                        type="submit"
                        variant="success"
                        disabled={addInProgress || !isDirty}>
                        {FORM_TEXTS.SUBMIT}
                      </Button>
                    </div>
                  </form>
                </div>
              </CommonModal>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
                customQuery="&isReconGL=true&reconGLFor=customer"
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
        </div>
      </div>
    </>
  );
};

export default CustomerReconGLconfig;

