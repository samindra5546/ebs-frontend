// --- third-party packages ---
import {
  Fragment,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import useGET from '@requisition/hooks/useGet';
import usePost from '@requisition/hooks/usePost';
import usePut from '@requisition/hooks/usePut';
import {
  isAdvanceRequisitionType,
  isPartnerRequisitionType
} from '@requisition/utils/requisitionPartner';
import { REQUISITION_DASHBOARD__ROUTE_PATH } from '@requisition/utils/routePathName';
import { RequisitionCreateSchema } from '@requisition/validation/requisition-schema';

// --- other modules ---
import { RequisitionComponentCode } from '@/constants/PermissionComponentCode';
import {
  formatDateWithTime12H,
  getCurrentDateTime
} from '@/utilities/dateFormatter';
import { getActiveBranch } from '@/utilities/localStorage';
import CommonTable from '@accounting/components/common/CommonTable';
import Loading from '@accounting/components/common/Loading';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter, {
  toPositiveIntOrNull
} from '@accounting/utils/other-text';

// --- local ---
import { sumDetailAmounts } from './requisitionAmountInput';
import { getRequisitionDetailHeadings } from './requisitionDetailHeadings';
import RequisitionDetailsTotalRow from './RequisitionDetailsTotalRow';
import RequisitionFormField from './RequisitionFormField';
import RequisitionPartnerFields from './RequisitionPartnerFields';

const headings = [
  {
    label: 'Review Date',
    // className: 'w-33',
    key: 'createdDate',
    render: (value) => formatDateWithTime12H(value)
  },
  { label: 'Name', className: '', key: 'approverName' },
  { label: 'Mail', className: '', key: 'approverMail' },
  { label: 'Remarks', className: '', key: 'approverRemarks' },
  { label: 'Status', className: '', key: 'approverStatusName' }
];

// Read-only table shown instead of the editable one while a Purchase Reference
// is selected. Same columns as the editable table, display only.
const purchaseRefHeadings = [
  { label: 'Item Description', key: 'itemDescription' },
  { label: 'Specification', key: 'specification', render: (v) => v || '-' },
  { label: 'Quantity', key: 'quantity' },
  { label: 'Unit', key: 'unit' },
  {
    label: 'Unit Price',
    key: 'unitPrice',
    className: 'text-end',
    render: (v) => amountFormatter(v)
  },
  {
    label: 'Total Price',
    key: 'amount',
    className: 'text-end',
    render: (v) => amountFormatter(v)
  }
];

export default function RequisitionCreateOrUpdate({
  formFields = [],
  requisitionId,
  requisitionData,
  approversList,
  notifyByList,
  isDataLoading
}) {
  const {
    hasAddPermission,
    hasPermission: hasSendForApprovalPermission,
    hasUpdatePermission
  } = useAccessPermission(RequisitionComponentCode.SendForApproval);

  /**
   * Currency follows the ACTIVE BRANCH instead of a hardcoded BDT / id 1.
   *
   * `getActiveBranch()` (localStorage) rather than `useBranchContext()`:
   * BranchProvider wraps only the header/sidebar in NavigationPanels, not the
   * routed page tree, so the context is not reachable from here. Accounting's
   * own pages read the branch the same way.
   *
   * NOTE the id is a GUID. The requisition service types
   * RequisitionDetailAddDto.currencyInformationId as `string uuid`, so the
   * literal `1` this replaced was an integer going into a uuid field.
   */
  const activeBranch = getActiveBranch();
  const branchCurrencyId = activeBranch?.currencyId ?? null;
  const branchCurrencyCode = activeBranch?.currencyCode ?? '';

  // One empty detail row, so the four places that seed one cannot drift apart.
  // useCallback is load-bearing, not decoration: `appendDetailRow` below is
  // passed to the memo'd cells in requisitionDetailHeadings.jsx, so a fresh
  // identity here on every render would break the memo and re-render every row
  // per keystroke.
  const buildEmptyDetailRow = useCallback(
    () => ({
      itemDescription: '',
      specification: '', // sent as `specification` in onSubmit
      quantity: 1,
      unitPrice: '',
      unit: '',
      amount: '',
      currencyInformationId: branchCurrencyId
    }),
    [branchCurrencyId]
  );

  const [isEditing] = useState(requisitionId ? true : false);
  const [deletedIds, setDeletedIds] = useState(['']);

  // useCallback is load-bearing: this is passed to the memo'd
  // RequisitionFormField, so a fresh identity per render would re-render every
  // field on every keystroke.
  const storeDeletedIds = useCallback((newDeleteId) => {
    setDeletedIds((prevState) => {
      if (prevState?.includes(newDeleteId)) {
        return [...prevState];
      } else {
        return [...prevState, newDeleteId];
      }
    });
  }, []);

  const _deletedIds = deletedIds?.filter((id) => id !== '');

  const navigate = useNavigate();

  const [isCreateLoading, setIsCreateLoading] = useState(false);
  const [isSendForApproval, setIsSendForApproval] = useState(false);

  const gotoDashBoard = () => navigate(REQUISITION_DASHBOARD__ROUTE_PATH);

  const _selectedNotifyList = notifyByList?.filter((user) => {
    // if (selectedNotifyList?.includes(user?.email)) {
    //   return user;
    // }

    if (
      requisitionData?.requisitionNotifiers?.some(
        (ap) => ap?.notifierId === user?.id
      )
    ) {
      return user;
    }
  });

  const selectedApprovedByList = approversList?.filter((user) => {
    if (
      requisitionData?.requisitionApproverRemarks?.some(
        (ap) => ap?.approverId === user?.id
      )
    ) {
      return user;
    }
  });

  // Edit mode: a saved `specification` is shown in the Specification input.
  const selectedRequisitionDetails = requisitionData?.requisitionDetails.map(
    (item) => ({ ...item, specification: item?.specification ?? '' })
  );

  const _requisitionData = {
    ...requisitionData,
    id: requisitionId,
    notifyTo: _selectedNotifyList,
    approvedBy: selectedApprovedByList,
    requisitionDetails: selectedRequisitionDetails
  };

  const { data: requisitionDropdownUnit } = useGET({
    apiEndpoint: `${API.DROPDOWN_FOR_UNIT}`
  });

  // The requisition type options (id + name): needed to recognise an "Advance"
  // type, both by the Partner fields and by the schema's partner-required rule.
  const requisitionTypeOptions = formFields?.find(
    (field) => field?.name === 'requisitionType'
  )?.options;

  // Same query as RequisitionPartnerFields (shared React Query key, one
  // request); here only so the schema's "<Partner> is required" message can use
  // the same dynamic label as the field.
  const { data: partnerTypeRes } = useGET({
    apiEndpoint: API.GET_PARTNER_TYPE_DROPDOWN__URL
  });

  // form hook
  const { register, control, handleSubmit, setValue, reset } = useForm({
    resolver: yupResolver(RequisitionCreateSchema),
    // Form CONTEXT, not a resolver option: @hookform/resolvers overwrites a
    // resolver-level `context` with this one. RHF re-reads it on every render,
    // so it is current once the types finish loading.
    context: {
      requisitionTypes: requisitionTypeOptions,
      partnerTypes: partnerTypeRes?.data
    },
    defaultValues: isEditing
      ? _requisitionData?.requisitionDetails?.length > 0
        ? _requisitionData
        : {
            ..._requisitionData,
            requisitionDetails: [buildEmptyDetailRow()]
          }
      : {
          requisitionDate: getCurrentDateTime(),
          remarks: '',
          subject: '',
          department: '',
          requisitionDetails: [buildEmptyDetailRow()],
          totalAmountCurrency: branchCurrencyCode
        },
    values:
      isEditing && _requisitionData?.requisitionDetails?.length > 0
        ? _requisitionData
        : {
            ..._requisitionData,
            requisitionDetails: [buildEmptyDetailRow()]
          }
  });

  /**
   * This component deliberately has NO formState/errors subscription.
   *
   * `CommonInputFields` calls `control.setError(name, null)` on every
   * keystroke and RHF broadcasts it to every `formState.errors` reader, so any
   * subscription here re-renders the entire form (field grid, rich-text
   * editor, approver CommonTable, attachment previews) on every character
   * typed anywhere. Errors are read where they are displayed instead:
   * RequisitionFormField and each cell in requisitionDetailHeadings.jsx call
   * `useFormState({ name })` scoped to their own field.
   *
   * Do not reintroduce `formState: { errors }` on the useForm() above.
   */

  /**
   * Every request in this flow goes through the module hooks now, not bare
   * `requisitionAPI` calls.
   *
   * `mutateAsync` throughout, because the flow is sequenced: create/update the
   * requisition, read the new id off the response, then upload attachments
   * against it. `onError` is a deliberate no-op on all five - `onSubmit`
   * already owns the try/catch blocks (which also clear `isCreateLoading` and
   * decide whether to navigate), so letting the hooks report as well would
   * surface two errors for one failure.
   *
   * Two PUT hooks rather than one with a computed endpoint: a hook's endpoint
   * is fixed at call time, and the update path picks between Send-For-Approval
   * and plain Update per submission.
   */
  const { mutateAsync: sendForApproval } = usePut({
    endpoint: API.SEND_FOR_APPROVAL__URL,
    onError: () => {}
  });

  const { mutateAsync: updateRequisition } = usePut({
    endpoint: API.UPDATE_REQUISITION__URL,
    onError: () => {}
  });

  const { mutateAsync: createRequisition } = usePost({
    endpoint: API.CREATE_REQUISITION__URL,
    onError: () => {}
  });

  const { mutateAsync: updateAttachment } = usePost({
    endpoint: API.UPDATE_REQUISITION_ATTACHMENT__URL,
    isMultipart: true,
    onError: () => {}
  });

  const { mutateAsync: createAttachment } = usePost({
    endpoint: API.CREATE_REQUISITION_ATTACHMENT__URL,
    isMultipart: true,
    onError: () => {}
  });

  // submit form
  async function onSubmit(data) {
    const _notifyTo = data?.notifyTo?.map((n) => ({
      notifierId: n.id,
      notifierEmail: n.email
    }));

    const _approvedBy = data?.approvedBy?.map((a) => ({
      approverId: a.id,
      approverMail: a.email,
      approverStatus: 1
    }));

    const requisitionType = toPositiveIntOrNull(data?.requisitionType);
    const priority = toPositiveIntOrNull(data?.priority) || 0;
    const departmentId = data?.departmentId ?? null;
    const totalAmount = sumDetailAmounts(data?.requisitionDetails);
    const successful_approval_msg = 'Successfully send for Approval';

    // The table's "Specification" input is the form field `specification` and
    // goes out under the same name; `?? ''` keeps the key present even for a
    // row that never had the field (e.g. one loaded from an older requisition).
    const requisitionDetails = data?.requisitionDetails
      ?.filter(
        (item) => item?.itemDescription?.length !== 0 && item?.amount !== 0
      )
      ?.map((item) => ({
        ...item,
        // The grouped Unit Price input keeps its value as a string in form
        // state; the API wants a number. Number() keeps any decimals the field
        // allows (up to 2) instead of cutting them off.
        unitPrice: Number(item?.unitPrice),
        specification: item?.specification ?? ''
      }));
    const _requisitionDetails =
      requisitionDetails?.length > 0 ? requisitionDetails : null;

    // Payment For (`partnerType`) + Partner belong to "Advance" and "Payment"
    // requisitions. For any other type the keys are omitted entirely, so their
    // payload is exactly what it was - and a partner picked and then abandoned
    // by switching type is never sent.
    // `advancePurpose` (the picked id, a number) is Advance-only, and optional: the key is left out
    // when no purpose is chosen, rather than sent as null / ''.
    const partnerPayload = isPartnerRequisitionType(
      requisitionTypeOptions,
      data?.requisitionType
    )
      ? {
          partnerType: toPositiveIntOrNull(data?.partnerType),
          partnerId: data?.partnerId,
          // Optional Purchase Reference; null when none is chosen.
          requisitionRefId: data?.requisitionRefId || null,
          ...(isAdvanceRequisitionType(
            requisitionTypeOptions,
            data?.requisitionType
          ) && data?.advancePurpose
            ? { advancePurpose: toPositiveIntOrNull(data.advancePurpose) }
            : {})
        }
      : {};

    if (isEditing) {
      setIsCreateLoading(true);
      // Updating
      try {
        const requisitionInputDataUpdate = {
          id: requisitionId,
          requisitionCode: data?.requisitionCode,
          requisitionDate: getCurrentDateTime(data?.requisitionDate) || null,
          requisitionType,
          priority,
          totalAmount,
          subject: data?.subject,
          requiredDate: formatDate(data?.requiredDate),
          department: data?.department,
          departmentId,
          remarks: data?.remarks,
          requisitionNotifiers: _notifyTo,
          requisitionApproverRemarks: _approvedBy,
          ...partnerPayload,
          ...(_requisitionDetails
            ? { requisitionDetails: _requisitionDetails }
            : {})
        };

        await (isSendForApproval ? sendForApproval : updateRequisition)(
          requisitionInputDataUpdate
        );

        notifySuccess(
          isSendForApproval
            ? successful_approval_msg
            : 'Requisition Updated Successfully: '
        );

        if (data?.id) {
          // remove and create new attachment
          const formData = new FormData();

          //-- files
          for (let i = 0; i < data?.files?.length; i++) {
            formData.append('files', data?.files?.[i]);
          }

          //-- deleted id's
          for (let i = 0; i < _deletedIds?.length; i++) {
            formData.append('deletedId', String(_deletedIds[i]));
          }
          formData.append('requisitionId', data?.id);

          if (_deletedIds?.length > 0 || data?.files?.length > 0) {
            try {
              await updateAttachment(formData);

              notifySuccess('Requisition Attachment Updated Successfully');

              // setIsCreateLoading(false);
              handleReset();
              gotoDashBoard();
            } catch (error) {
              errorMessageHandler(error);
            }
          } else {
            handleReset();
            gotoDashBoard();
          }
        }

        setIsCreateLoading(false);
        handleReset();
        gotoDashBoard();
      } catch (error) {
        setIsCreateLoading(false);
        errorMessageHandler(error);
      }
    } else {
      setIsCreateLoading(true);
      try {
        const requisitionInputData = {
          requisitionDate: getCurrentDateTime(),
          requisitionType,
          subject: data?.subject,
          priority,
          requiredDate: formatDate(data?.requiredDate),
          department: data?.department,
          departmentId,
          remarks: data?.remarks,
          requisitionNotifiers: _notifyTo,
          requisitionApproverRemarks: _approvedBy,
          totalAmount: totalAmount,
          ...partnerPayload,
          ...(_requisitionDetails
            ? { requisitionDetails: _requisitionDetails }
            : {})
        };

        // send for approval --
        let createRequisitionResponse;

        createRequisitionResponse = isSendForApproval
          ? await sendForApproval(requisitionInputData)
          : await createRequisition(requisitionInputData);

        const requisitionData = createRequisitionResponse?.data?.data ?? {};

        notifySuccess(
          isSendForApproval
            ? successful_approval_msg
            : 'Requisition created successfully '
        );

        if (data?.files?.length === 0) {
          handleReset();
          setIsCreateLoading(false);
          gotoDashBoard();
        }

        // attachment creations --
        if (requisitionData?.id && data?.files?.length > 0) {
          try {
            const formData = new FormData();
            for (let i = 0; i < data?.files?.length; i++) {
              formData.append('files', data?.files[i]);
            }

            formData.append('requisitionId', requisitionData?.id);

            const createAttachmentResponse = await createAttachment(formData);

            notifySuccess(
              'Attachment: ',
              createAttachmentResponse?.data?.message
            );
            handleReset();

            setIsCreateLoading(false);
          } catch (error) {
            setIsCreateLoading(false);
            errorMessageHandler(error);
          }
        }
        gotoDashBoard();
      } catch (error) {
        setIsCreateLoading(false);
        errorMessageHandler(error);
      }
    }
  }

  // reset form
  function handleReset() {
    reset({
      amount: 0,
      approvedBy: '',
      notifyTo: null,
      files: null,
      totalAmountCurrency: branchCurrencyCode,
      requisitionDetails: [buildEmptyDetailRow()]
    });
  }

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'requisitionDetails'
  });

  /**
   * Purchase Reference -> the referenced requisition's items.
   *
   * While one is selected, its `requisitionDetails` are fetched, shown in a
   * read-only table AND written into the form's `requisitionDetails` (via
   * `replace`), so validation and the submit payload use exactly what is on
   * screen. The source rows' own `id`s are dropped: they belong to the
   * referenced requisition, not this one. Clearing the reference (or switching
   * to a non-partner type) puts back one empty editable row.
   */
  const [watchedType, watchedRefId] = useWatch({
    control,
    name: ['requisitionType', 'requisitionRefId']
  });
  const purchaseRefId = isPartnerRequisitionType(
    requisitionTypeOptions,
    watchedType
  )
    ? watchedRefId || null
    : null;

  const { data: purchaseRefRes, isFetching: isPurchaseRefFetching } = useGET({
    apiEndpoint: `${API.GET_REQUISITION__URL}/${purchaseRefId}`,
    isEnable: !!purchaseRefId
  });

  const purchaseRefDetails = useMemo(
    () =>
      purchaseRefId
        ? (purchaseRefRes?.data?.requisitionDetails ?? []).map(
            // eslint-disable-next-line no-unused-vars
            ({ id, ...item }) => ({
              ...item,
              specification: item?.specification ?? ''
            })
          )
        : [],
    [purchaseRefId, purchaseRefRes]
  );

  // CommonTable keys its rows by index, so row 0's input cells survive the
  // swap between the two tables and keep showing the referenced item. Bumping
  // this key after the reset remounts the editable table against clean values.
  const [manualTableKey, setManualTableKey] = useState(0);
  const wasPurchaseRefActive = useRef(false);
  useLayoutEffect(() => {
    if (purchaseRefId) {
      if (purchaseRefDetails.length > 0) {
        replace(purchaseRefDetails);
        wasPurchaseRefActive.current = true;
      }
    } else if (wasPurchaseRefActive.current) {
      wasPurchaseRefActive.current = false;
      replace([buildEmptyDetailRow()]);
      setManualTableKey((key) => key + 1);
    }
  }, [purchaseRefId, purchaseRefDetails, replace, buildEmptyDetailRow]);

  /**
   * `watch('requisitionDetails')` used to live here. It subscribed this whole
   * component to every change in the field array, so one keystroke in one row
   * re-rendered the parent AND every row. The subscription now lives inside
   * the Total Price cell (its own two numeric fields) and
   * RequisitionDetailsTotalRow (the array, for the total) - see the note in
   * requisitionDetailHeadings.jsx.
   *
   * Also removed: `useEffect(() => setValue('watchRequisitionDetails'), [])`,
   * which set a form field literally named "watchRequisitionDetails" to
   * undefined. It fed nothing and is not a payload key.
   */

  // Stable across renders so the memo'd cells in requisitionDetailHeadings.jsx
  // actually hold.
  const appendDetailRow = useCallback(
    () => append(buildEmptyDetailRow()),
    [append, buildEmptyDetailRow]
  );

  const detailHeadings = getRequisitionDetailHeadings({
    control,
    setValue,
    unitOptions: requisitionDropdownUnit?.data,
    getRowIndex: (row) => fields.findIndex((field) => field.id === row.id),
    canRemove: fields.length > 1,
    onRemove: remove,
    onAppend: appendDetailRow
  });

  // Details (`remarks`) and Attachment share one row BELOW the details table;
  // everything else stays in the header grid above it.
  const isBottomRowField = (field) =>
    field?.name === 'remarks' || field?.name === 'attachment';
  const topFormFields = formFields?.filter((field) => !isBottomRowField(field));
  const bottomFormFields = formFields?.filter(isBottomRowField);

  const renderFormField = (formField) => (
    <RequisitionFormField
      key={formField?.name}
      formField={formField}
      control={control}
      register={register}
      setValue={setValue}
      deletedIds={deletedIds}
      onDeletedIdsChange={storeDeletedIds}
      requisitionAttachments={requisitionData?.requisitionAttachments}
    />
  );

  return (
    <div className="card-body">
      {isDataLoading ? (
        <Loading />
      ) : (
        <div className="form-validation">
          <form
            onSubmit={handleSubmit(onSubmit)}
            encType={'multipart/form-data'}>
            <div className="row p-0 m-0">
              {topFormFields?.map((formField) => (
                <Fragment key={formField?.name}>
                  {renderFormField(formField)}
                  {/* Partner Type + Partner, right after Requisition Type,
                      and only while that type is an "Advance" one. */}
                  {formField?.name === 'requisitionType' && (
                    <RequisitionPartnerFields
                      control={control}
                      setValue={setValue}
                      requisitionTypes={requisitionTypeOptions}
                    />
                  )}
                </Fragment>
              ))}
            </div>

            <div className="row mx-0 ">
              {/* ----- start requisition details table ----- */}
              <div className="d-flex align-items-center gap-2 mt-2">
                <h5 className="mb-0"># Requisition Details</h5>
                {purchaseRefId && purchaseRefRes?.data?.requisitionCode && (
                  <span
                    className="badge"
                    style={{
                      backgroundColor: 'var(--primary)',
                      color: 'var(--on-primary)'
                    }}>
                    Loaded from {purchaseRefRes.data.requisitionCode}
                  </span>
                )}
              </div>
              {/* Same CommonTable Purchase Order's items table uses. The Grand
                  Total row is passed as `children`, which CommonTable renders
                  at the end of its <tbody>. */}
              {purchaseRefId ? (
                <CommonTable
                  key="purchase-ref"
                  headings={purchaseRefHeadings}
                  data={purchaseRefDetails}
                  isLoading={isPurchaseRefFetching}
                  page={0}
                  size={0}
                  disablePagination
                  hasScrollAnimation={false}>
                  <tr className="item-center">
                    <td colSpan={6} className="text-end">
                      <p className="fs-4 fw-medium p-1">Grand Total:</p>
                    </td>
                    <td className="text-end fw-medium">
                      {amountFormatter(sumDetailAmounts(purchaseRefDetails))}
                    </td>
                  </tr>
                </CommonTable>
              ) : (
                <CommonTable
                  key={`manual-${manualTableKey}`}
                  headings={detailHeadings}
                  data={fields}
                  isLoading={false}
                  page={0}
                  size={0}
                  disablePagination
                  hasScrollAnimation={false}>
                  <RequisitionDetailsTotalRow
                    control={control}
                    rowCount={fields.length}
                  />
                </CommonTable>
              )}
              {/* ----- end requisition details table ----- */}

              {/* ----- start details + attachment row ----- */}
              <div className="row p-0 m-0 mt-3">
                {bottomFormFields?.map(renderFormField)}
              </div>
              {/* ----- end details + attachment row ----- */}

              {/* ----- start approver remarks ----- */}
              {isEditing &&
              requisitionData?.requisitionApproverRemarks?.length > 0 ? (
                <Fragment>
                  <h5 className="mt-5"># Remarks List</h5>
                  <CommonTable
                    headings={headings}
                    data={requisitionData?.requisitionApproverRemarks}
                    page={0}
                    size={0}
                  />
                </Fragment>
              ) : null}
              {/* ----- end approver remarks ----- */}

              <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                <button
                  type="button"
                  className="btn btn-danger mt-2"
                  onClick={handleReset}
                  disabled={isCreateLoading}>
                  {isEditing ? 'Reset' : 'Clear'}
                </button>

                {(hasAddPermission || hasUpdatePermission) && (
                  <button
                    type="submit"
                    className="btn btn-success mt-2"
                    disabled={isCreateLoading}
                    onClick={() => setIsSendForApproval(false)}>
                    {isEditing ? 'Update' : 'Save'}
                  </button>
                )}

                {hasSendForApprovalPermission && (
                  <button
                    type="submit"
                    className="btn btn-success mt-2"
                    disabled={isCreateLoading}
                    onClick={() => setIsSendForApproval(true)}>
                    {'Send For Approval'}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
