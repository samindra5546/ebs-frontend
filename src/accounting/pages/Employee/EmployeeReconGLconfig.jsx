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
import { postingKeyTypes, reconGlTypes } from '@accounting/utils/constants';
import { notifySuccess, notifyWarning } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';
import { buildReconGlMapUrl, toGroupIds } from '@accounting/utils/reconGlMap';
import styles from '@accounting/pages/chequeManagement/common.module.css';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { getActiveBranch } from '@/utilities/localStorage';

// The two lookups below want the same party type in two different forms: the
// recon-GL dropdown takes the numeric reconGlTypes id, while the Chart of
// Account search takes the lower-cased name. Named here so a reader doesn't
// have to work out that the literal 6 and the string 'employee' are the same
// thing (Supplier/Customer both inline the number, which is easy to misread).
const RECON_GL_FOR_ID = reconGlTypes.Employee;
const RECON_GL_FOR_NAME = 'employee';

const EmployeeReconGLconfig = () => {
  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const { EMPLOYEE_RECON_TITLE_TEXT, TITLE_TEXT, EMPLOYEE_RECON_LIST } =
    BREADCRUMB_TEXT.employee;

  const multiSelectClearAllRef = useRef(null);

  const [isAdd, setIsAdd] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const [selected, setSelected] = useState([]);
  const [initialSelectedItems, setInitialSelectedItems] = useState([]);

  const isSearching = useIsSearching(searchValues);
  const activeBranch = getActiveBranch();

  // `rId` and `reconGlName` exist only to fill the two read-only filter inputs
  // from the picked recon GL - the list endpoint doesn't accept them, so they
  // are stripped before the request.
  const apiSearchValues = useMemo(() => {
    // eslint-disable-next-line no-unused-vars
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
        header: 'Employee Name',
        accessorKey: 'employeeName',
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

  const initialValues = {
    reconGlId: '',
    // Group option objects from the multi-select (one or more).
    groupIds: []
  };

  const {
    handleSubmit,
    reset,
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

  // The employee list belongs to a Recon GL + Groups pair, so a new Recon GL
  // starts over at Group.
  const handleReconGlChange = () => setValue('groupIds', []);

  const resetFormHandler = () => {
    reset();
    setSelected([]);
    multiSelectClearAllRef.current?.clearAll();
  };

  const handleAddBtn = () => setIsAdd(true);

  const modalClose = () => {
    setIsAdd(false);
    resetFormHandler();
  };

  const { data, isLoading, refetch } = useGET(
    API.EMPLOYEE_RECON_GL_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    apiSearchValues,
    hasViewPermission
  );

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  const { mutate, isLoading: addInProgress } = usePost(
    API.EMPLOYEE_RECON_GL_ADD,
    onSuccess
  );

  // Recon GLs available for mapping - only fetched while the modal or the
  // filter panel is actually open.
  const { data: reconGLList } = useGET(
    `${API.SP_CODE_DD}`,
    {
      reconGLFor: RECON_GL_FOR_ID,
      branchIds: activeBranch?.branchId ?? null
    },
    isAdd || searchLayout
  );

  const sanitizedReconList = reconGLList?.data?.map((item) => ({
    ...item,
    name: `(${item?.code}) ${item?.name}`
  }));

  // Every employee, each carrying its own current mapping (if any) for the
  // selected recon GL. Disabled entries are already mapped elsewhere and the
  // backend won't let this screen move them.
  const { data: { data: groupOptions = [] } = {} } = useGET(
    API.PARTNER_GROUP_DROPDOWN,
    { partnerType: postingKeyTypes.Employee },
    isAdd
  );

  // Nothing is fetched on picking the Recon GL - the employee list loads only
  // once at least one Group is chosen as well.
  const {
    data: EmployeeReconData,
    isLoading: employeeGlLoading,
    isSuccess
  } = useGET(
    buildReconGlMapUrl(API.EMPLOYEE_RECON_GL_MAP, {
      reconGlId: selectedReconGlId,
      groupIds: selectedGroupIds
    }),
    null,
    hasMapScope
  );

  const employeeGLlist = EmployeeReconData?.data?.employees?.map((item) => ({
    label: `${item?.name} (${item?.code})`,
    value: item?.id,
    isDisabled: item?.employeeReconGlMap?.isEditable === false,
    mapId: item?.employeeReconGlMap?.id ?? null
  }));

  // Whatever is already mapped becomes both the on-screen selection and the
  // baseline the submit diffs against.
  useEffect(() => {
    const mappedEmployees = EmployeeReconData?.data?.employees
      ?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id,
        isSelected: !!item?.employeeReconGlMap?.id,
        isDisabled: item?.employeeReconGlMap?.isEditable === false,
        mapId: item?.employeeReconGlMap?.id
      }))
      ?.filter((item) => item?.isSelected === true);

    setSelected(mappedEmployees?.length > 0 ? mappedEmployees : []);
    setInitialSelectedItems(mappedEmployees?.length > 0 ? mappedEmployees : []);
  }, [isSuccess, EmployeeReconData]);

  /**
   * The screen edits a set, but the API takes a changeset: what the user newly
   * ticked becomes `addedItems`, what they un-ticked becomes `deletedItems`
   * (carrying the existing map id so the backend can find the row to remove).
   * Anything left untouched is sent in neither list.
   *
   * Non-editable entries are filtered out of BOTH sides first, so a locked
   * mapping can never be read as a deletion just because the control renders
   * it as unselectable.
   */
  const prepareFinalData = (initialArr, finalArr, reconGlId) => {
    const filterSelectable = (arr = []) =>
      arr.filter((item) => !item?.isDisabled);

    const initialMap = new Map(
      filterSelectable(initialArr).map((item) => [item.value, item])
    );
    const finalMap = new Map(
      filterSelectable(finalArr).map((item) => [item.value, item])
    );

    const addedItems = Array.from(finalMap.values())
      .filter((item) => !initialMap.has(item.value))
      .map((item) => ({ employeeId: item?.value, reconGlId }));

    const deletedItems = Array.from(initialMap.values())
      .filter((item) => !finalMap.has(item.value))
      .map((item) => ({
        employeeId: item?.value,
        id: item?.mapId,
        reconGlId
      }));

    return { addedItems, deletedItems };
  };

  const onSubmit = (formValues) => {
    // if (!selected?.length) {
    //   notifyWarning('Empty Selection');
    //   return;
    // }

    const payload = prepareFinalData(
      initialSelectedItems,
      selected,
      formValues?.reconGlId
    );

    if (!payload?.addedItems?.length && !payload?.deletedItems?.length) {
      notifyWarning('No changes to submit!');
      return;
    }

    mutate(payload);
  };

  const handleSelection = (data) => setSelected(data);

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
        label: 'Employee',
        name: 'employeeIds',
        type: 'accCustomSearchableMultiselectDropdown',
        options: employeeGLlist
      }
    ],
    [sanitizedReconList, groupOptions, selectedReconGlId, employeeGLlist]
  );

  // Picking a recon GL in the filter also fills the two read-only display
  // fields beside it, so the user sees which GL number/name they filtered on.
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

  const searchFields = [
    {
      label: 'Employee Name',
      name: 'employeeName',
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
      asyncOptionsUrl: `${API.GlCode}?isActive=true&isReconGL=true&reconGLFor=${RECON_GL_FOR_NAME}&glCode=`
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
        activeMenu={EMPLOYEE_RECON_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={EMPLOYEE_RECON_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div className="form-validation">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="d-flex justify-content-between">
                      <h3 className="mb-3">Modify Employee Recon GL</h3>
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
                            // Remounts the multiselect when the recon GL or
                            // group set changes, so its internal selection
                            // can't carry over from the previous pair.
                            key={
                              field?.type ===
                              'accCustomSearchableMultiselectDropdown'
                                ? `employee-${selectedReconGlId}-${selectedGroupIds.join(',')}`
                                : `employee-${selectedReconGlId}`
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
                                !!selectedReconGlId && employeeGlLoading,
                              // Stays locked until a Group is picked - the list
                              // only loads for a Recon GL + Groups pair.
                              disabled: !hasMapScope,
                              onChangeCustom: handleSelection,
                              preselectedIds:
                                employeeGLlist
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
                customQuery={`&isReconGL=true&reconGLFor=${RECON_GL_FOR_NAME}`}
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

export default EmployeeReconGLconfig;
