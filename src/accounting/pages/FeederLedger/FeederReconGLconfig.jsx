// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';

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

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import {
  buildFeederMapChangeset,
  buildFeederMapSelection,
  buildFeederReconColumns,
  buildFeederReconSearchFields,
  FEEDER_RECON_GL_FOR
} from './feederConfig';

/**
 * Feeder Recon GL Config.
 *
 * Same shape as `EmployeeReconGLconfig`: pick a recon GL, tick the feeders that
 * map to it, and submit the difference as a changeset. `GetPartiesByReconGl` is
 * the Feeder counterpart of Employee's `GetEmployeeReconGls` - it returns every
 * feeder annotated with its mapping to the picked GL (see
 * `buildFeederMapSelection`).
 *
 * Note a feeder's recon GLs can also be set from the Feeder screen itself
 * (`reconGlIds` on Add/Update) - this screen is the same mapping seen from the
 * GL side, exactly as Employee works.
 */
const FeederReconGLconfig = () => {
  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const { TITLE_TEXT, FEEDER_RECON_TITLE_TEXT, FEEDER_RECON_LIST } =
    BREADCRUMB_TEXT.feeder;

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

  // ------------------------------ form ------------------------------
  // `groupIds` holds the Group option objects from the multi-select.
  const initialValues = { reconGlId: '', groupIds: [] };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({ defaultValues: initialValues, values: initialValues });

  const selectedReconGlId = useWatch({ control, name: 'reconGlId' });
  const selectedGroups = useWatch({ control, name: 'groupIds' });
  const selectedGroupIds = useMemo(
    () => toGroupIds(selectedGroups),
    [selectedGroups]
  );
  const hasMapScope = Boolean(selectedReconGlId) && selectedGroupIds.length > 0;

  // The feeder list belongs to a Recon GL + Groups pair, so a new Recon GL
  // starts over at Group.
  const handleReconGlChange = () => setValue('groupIds', []);

  // ------------------------------ queries ------------------------------
  const { data, isLoading, refetch } = useGET(
    `${API.FEEDER_RECON_GL_MAP_LIST}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Recon GLs available for mapping - only fetched while the modal or the
  // filter panel is actually open.
  const { data: reconGLList } = useGET(
    API.SP_CODE_DD,
    {
      reconGLFor: FEEDER_RECON_GL_FOR,
      branchIds: activeBranch?.branchId ?? null
    },
    isAdd || searchLayout
  );

  // Every feeder, each carrying its own current mapping (if any) for the
  // selected recon GL. Entries whose map is not editable are already claimed
  // elsewhere and the backend won't let this screen move them.
  const { data: { data: groupOptions = [] } = {} } = useGET(
    API.PARTNER_GROUP_DROPDOWN,
    { partnerType: postingKeyTypes.Feeder },
    isAdd
  );

  // Nothing is fetched on picking the Recon GL - the feeder list loads only
  // once at least one Group is chosen as well.
  const { data: feederReconData, isLoading: feedersLoading } = useGET(
    buildReconGlMapUrl(API.FEEDER_RECON_GL_MAP, {
      reconGlId: selectedReconGlId,
      groupIds: selectedGroupIds
    }),
    null,
    hasMapScope
  );

  const { options: feederOptions, selected: mappedFeeders } = useMemo(
    () => buildFeederMapSelection(feederReconData?.data?.feeders ?? []),
    [feederReconData]
  );

  // Whatever is already mapped becomes both the on-screen selection and the
  // baseline the submit diffs against.
  useEffect(() => {
    setSelected(mappedFeeders);
    setInitialSelectedItems(mappedFeeders);
  }, [mappedFeeders]);

  // ------------------------------ handlers ------------------------------
  const resetFormHandler = () => {
    reset(initialValues);
    setSelected([]);
    multiSelectClearAllRef.current?.clearAll();
  };

  const handleAddBtn = () => setIsAdd(true);

  const modalClose = () => {
    setIsAdd(false);
    resetFormHandler();
  };

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  const { mutate, isLoading: addInProgress } = usePost(
    API.FEEDER_RECON_GL_ADD,
    onSuccess
  );

  const onSubmit = (formValues) => {
    const payload = buildFeederMapChangeset({
      initialSelection: initialSelectedItems,
      currentSelection: selected,
      reconGlId: formValues?.reconGlId
    });

    if (!payload?.addedItems?.length && !payload?.deletedItems?.length) {
      notifyWarning('No changes to submit!');
      return;
    }

    mutate(payload);
  };

  // ------------------------------ config ------------------------------
  // `CommonFilterFields` maps an `isSearchable` field's options through
  // dataValue/dataLabel ('id'/'name'), so the code is folded into `name` here.
  const reconGlOptions = useMemo(
    () =>
      reconGLList?.data?.map((item) => ({
        ...item,
        name: `(${item?.code}) ${item?.name}`
      })) ?? [],
    [reconGLList]
  );

  const columns = useMemo(
    () => buildFeederReconColumns({ page, size }),
    [page, size]
  );

  const searchFields = useMemo(
    () => buildFeederReconSearchFields({ reconGlOptions }),
    [reconGlOptions]
  );

  const fields = useMemo(
    () => [
      {
        label: 'Recon GL',
        name: 'reconGlId',
        type: 'searchableDropdown',
        options: reconGlOptions,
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
        label: 'Feeder',
        name: 'feederIds',
        type: 'accCustomSearchableMultiselectDropdown',
        options: feederOptions
      }
    ],
    [reconGlOptions, groupOptions, selectedReconGlId, feederOptions]
  );

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={FEEDER_RECON_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={FEEDER_RECON_LIST}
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
                size="lg"
                onClose={modalClose}
                title="Modify Feeder Recon GL"
                showCloseButton>
                <form onSubmit={handleSubmit(onSubmit)}>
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
                          // Remounts the multiselect when the recon GL or group
                          // set changes, so its internal selection can't carry
                          // over from the previous pair.
                          key={
                            field?.type ===
                            'accCustomSearchableMultiselectDropdown'
                              ? `feeder-${selectedReconGlId}-${selectedGroupIds.join(',')}`
                              : `feeder-${selectedReconGlId}`
                          }
                          type={field?.type}
                          name={field?.name}
                          label={field?.label}
                          placeholder={field?.placeholder}
                          errors={errors}
                          control={control}
                          floatingLabel
                          {...(field?.type === 'searchableDropdown' && {
                            isMulti: field?.isMulti,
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
                            propOptions: field?.options ?? [],
                            ref: multiSelectClearAllRef,
                            dataValue: 'value',
                            dataLabel: 'label',
                            isLoading: !!selectedReconGlId && feedersLoading,
                            // Stays locked until a Group is picked - the list
                            // only loads for a Recon GL + Groups pair.
                            disabled: !hasMapScope,
                            onChangeCustom: setSelected,
                            preselectedIds: mappedFeeders?.map(
                              (item) => item?.value
                            ),
                            isAllPreselected: false,
                            showDisabledCount: true
                          })}
                        />
                      </Col>
                    ))}
                  </Row>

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
              </CommonModal>
            )}

            {/*...................... Filter ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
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

export default FeederReconGLconfig;
