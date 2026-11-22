// --- third-party packages ---
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import Swal from 'sweetalert2';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import {
  closeSubmitProgress,
  showSubmitProgress,
  updateSubmitProgress,
  uploadPercent
} from '@requisition/helpers/submitProgress';
import useGET from '@requisition/hooks/useGet';
import usePost from '@requisition/hooks/usePost';
import usePut from '@requisition/hooks/usePut';
import useReturnToDashboard from '@requisition/hooks/useReturnToDashboard';
import {
  isAdvanceRequisitionType,
  isPartnerRequisitionType,
  isStockRequisitionType
} from '@requisition/utils/requisitionPartner';
import { productDisplayName } from '@requisition/utils/requisitionProduct';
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
import errorMessageHandler, {
  getErrorMessage
} from '@accounting/hooks/errorMessageHandler';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter, {
  toPositiveIntOrNull
} from '@accounting/utils/other-text';
import { API as PURCHASE_INVENTORY_API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import usePurchaseInventoryGET from '@purchaseInventory/hooks/use-get.hook';

// --- local ---
import { sumDetailAmounts } from './requisitionAmountInput';
import { getRequisitionDetailHeadings } from './requisitionDetailHeadings';
import RequisitionDetailsTotalRow from './RequisitionDetailsTotalRow';
import RequisitionFormField from './RequisitionFormField';
import RequisitionPartnerFields from './RequisitionPartnerFields';

// Second step of the submit progress dialog (see onSubmit).
const UPLOADING_TITLE = 'Uploading attachments...';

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
      // Item Description is the product picker: a pick fills itemDescription
      // (the product name) and productId; productLabel / productSearch are UI
      // only and are stripped in onSubmit (@requisition/utils/requisitionProduct).
      productId: null,
      productLabel: '',
      productSearch: '',
      itemDescription: '',
      specification: '', // sent as `specification` in onSubmit
      quantity: 1,
      unitPrice: '',
      unit: '',
      // 0, not '': it must equal what the Total Price cell computes for an
      // empty row (1 x no price). On mount the cell writes its total, then
      // useForm's `values` reset puts this default back in the same tick, and
      // the total never changes on an unpriced Stock row - so a '' here went
      // out as `amount: ''`. A priced row is rewritten once its price is typed.
      amount: 0,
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

  const [isCreateLoading, setIsCreateLoading] = useState(false);
  const [isSendForApproval, setIsSendForApproval] = useState(false);

  // Back to the dashboard list this was opened from (tile filter and page).
  const gotoDashBoard = useReturnToDashboard();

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
  // The picker shows the saved itemDescription (= the product name) with the
  // row's `sku` when the row carries one, and the row keeps its saved
  // productId until the text is changed.
  const selectedRequisitionDetails = requisitionData?.requisitionDetails.map(
    (item) => ({
      ...item,
      specification: item?.specification ?? '',
      productId: item?.productId ?? null,
      productLabel: productDisplayName(item?.itemDescription, item?.sku),
      productSearch: '',
      // A Stock requisition row saved without a price comes back null; the
      // grouped money input wants a string.
      unitPrice: item?.unitPrice ?? ''
    })
  );

  const _requisitionData = {
    ...requisitionData,
    id: requisitionId,
    notifyTo: _selectedNotifyList,
    approvedBy: selectedApprovedByList,
    requisitionDetails: selectedRequisitionDetails
  };

  // Unit options: purchase inventory's UoM list ({ id, name, ... }) on the
  // purchase inventory base URL, replacing the deprecated requisition DropdownForUnit
  // (2026-11-19). The row still stores and sends the unit NAME (`unit` is a
  // string in the requisition DTOs).
  const { data: uomRes } = usePurchaseInventoryGET(
    PURCHASE_INVENTORY_API.DROPDOWN_UOM,
    null,
    true
  );

  // Same query as RequisitionPartnerFields (shared React Query key, one
  // request); here only so the schema's "<Partner> is required" message can use
  // the same dynamic label as the field.
  const { data: partnerTypeRes } = useGET({
    apiEndpoint: API.GET_PARTNER_TYPE_DROPDOWN__URL
  });

  // form hook
  const { register, control, handleSubmit, setValue, reset, trigger } = useForm(
    {
      resolver: yupResolver(RequisitionCreateSchema),
      // Form CONTEXT, not a resolver option: @hookform/resolvers overwrites a
      // resolver-level `context` with this one. RHF re-reads it on every render,
      // so it is current once the partner types finish loading. (Requisition
      // types need no context: they are matched by their fixed ids.)
      context: {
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
    }
  );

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

  // Attachment uploads move the progress dialog's bar.
  const reportUploadProgress = (event) =>
    updateSubmitProgress(UPLOADING_TITLE, uploadPercent(event));

  const { mutateAsync: updateAttachment } = usePost({
    endpoint: API.UPDATE_REQUISITION_ATTACHMENT__URL,
    isMultipart: true,
    onUploadProgress: reportUploadProgress,
    onError: () => {}
  });

  const { mutateAsync: createAttachment } = usePost({
    endpoint: API.CREATE_REQUISITION_ATTACHMENT__URL,
    isMultipart: true,
    onUploadProgress: reportUploadProgress,
    onError: () => {}
  });

  // Leaving mid-save (browser Back) must not strand the blocking dialog over
  // the next page. Closes only the progress dialog, never another Swal.
  useEffect(() => () => closeSubmitProgress(), []);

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

    // A Stock requisition may leave Unit Price empty, so its rows can total 0.
    const isStockRequisition = isStockRequisitionType(data?.requisitionType);

    // The table's "Specification" input is the form field `specification` and
    // goes out under the same name; `?? ''` keeps the key present even for a
    // row that never had the field (e.g. one loaded from an older requisition).
    const requisitionDetails = data?.requisitionDetails
      // Drops empty rows. For a priced type a 0 total means an empty row; on a
      // Stock requisition it is a real, unpriced item and must be kept.
      ?.filter(
        (item) =>
          item?.itemDescription?.length !== 0 &&
          (isStockRequisition || item?.amount !== 0)
      )
      // `productLabel` / `productSearch` are the product picker's UI state, not
      // DTO keys (the add/update DTOs are additionalProperties: false).
      // eslint-disable-next-line no-unused-vars
      ?.map(({ productLabel, productSearch, ...item }) => ({
        ...item,
        // nullable uuid: a row without a product sends null, never '' (an
        // empty string does not bind to a Guid).
        productId: item?.productId || null,
        // The grouped Unit Price input keeps its value as a string in form
        // state; the API wants a number. Number() keeps any decimals the field
        // allows (up to 2) instead of cutting them off. Empty (only possible on
        // a Stock requisition, the schema requires it elsewhere) goes out as
        // null - "no price" - rather than Number('') = 0.
        unitPrice:
          item?.unitPrice === '' ||
          item?.unitPrice === null ||
          item?.unitPrice === undefined
            ? null
            : Number(item?.unitPrice),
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
    const partnerPayload = isPartnerRequisitionType(data?.requisitionType)
      ? {
          partnerType: toPositiveIntOrNull(data?.partnerType),
          partnerId: data?.partnerId,
          // Optional Purchase Reference; null when none is chosen.
          requisitionRefId: data?.requisitionRefId || null,
          ...(isAdvanceRequisitionType(data?.requisitionType) &&
          data?.advancePurpose
            ? { advancePurpose: toPositiveIntOrNull(data.advancePurpose) }
            : {})
        }
      : {};

    /*
     * One process, one dialog, one result (2026-11-09). The requisition call
     * and its attachment call are steps of the same save, so a blocking
     * progress dialog covers both - "Saving..." then "Uploading attachments"
     * with a live bar - and the user gets ONE toast at the end. Before, every
     * request toasted on its own (create: "created" + an "Attachment: " toast
     * that dropped the server message), the update path navigated to the
     * dashboard twice, and a failed upload flashed an error while the page
     * left as if all was well.
     */
    const files = Array.from(data?.files ?? []);
    const requisitionPayload = isEditing
      ? {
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
        }
      : {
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

    setIsCreateLoading(true);
    showSubmitProgress(
      isSendForApproval
        ? 'Sending for approval...'
        : isEditing
          ? 'Updating requisition...'
          : 'Saving requisition...'
    );

    // Step 1 - the requisition. On failure nothing was saved: stay on the
    // page with the entered data, buttons back on.
    let savedRequisitionId;
    try {
      if (isEditing) {
        await (isSendForApproval ? sendForApproval : updateRequisition)(
          requisitionPayload
        );
        savedRequisitionId = data?.id ?? requisitionId;
      } else {
        const response = isSendForApproval
          ? await sendForApproval(requisitionPayload)
          : await createRequisition(requisitionPayload);
        savedRequisitionId = response?.data?.data?.id;
      }
    } catch (error) {
      closeSubmitProgress();
      setIsCreateLoading(false);
      errorMessageHandler(error);
      return;
    }

    // Step 2 - attachments, only when there is something to send: new files,
    // and on update also removed ones. Same endpoints and form fields as
    // before.
    const removedIds = isEditing ? (_deletedIds ?? []) : [];

    if (files.length > 0 || removedIds.length > 0) {
      updateSubmitProgress(UPLOADING_TITLE, 0);
      try {
        // Before, a create response without an id skipped the upload in
        // silence; now it is reported like any other failed upload.
        if (!savedRequisitionId) {
          throw new Error(
            'The server did not return the requisition id, so the attachments could not be linked to it.'
          );
        }

        const formData = new FormData();
        files.forEach((file) => formData.append('files', file));
        removedIds.forEach((id) => formData.append('deletedId', String(id)));
        formData.append('requisitionId', savedRequisitionId);

        await (isEditing ? updateAttachment : createAttachment)(formData);
      } catch (error) {
        // The requisition IS saved, so staying here would invite a second,
        // duplicate save. Say exactly what happened, wait for the user, then
        // leave as before.
        closeSubmitProgress();
        await Swal.fire({
          icon: 'warning',
          title: isEditing
            ? 'Requisition updated, attachments not saved'
            : 'Requisition saved, attachments not uploaded',
          text: `${getErrorMessage(error)} Open the requisition from the dashboard to add them again.`,
          confirmButtonText: 'Go to dashboard',
          allowOutsideClick: false,
          allowEscapeKey: false
        });
        handleReset();
        gotoDashBoard();
        return;
      }
    }

    closeSubmitProgress();

    const savedWhat = isSendForApproval
      ? 'Requisition sent for approval'
      : isEditing
        ? 'Requisition updated successfully'
        : 'Requisition created successfully';
    notifySuccess(
      files.length > 0
        ? `${savedWhat} with ${files.length} attachment${files.length === 1 ? '' : 's'}`
        : savedWhat
    );

    handleReset();
    gotoDashBoard();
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
  const purchaseRefId = isPartnerRequisitionType(watchedType)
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
  /**
   * `+` lives on the last row only (voucher design), so pressing it unmounts
   * the very button that was pressed and focus would fall to <body>. Land in
   * the new row's Item Description instead - the next thing to fill. Only
   * after a `+`, never after a reset or a Purchase Reference load.
   */
  const focusNewRowRef = useRef(false);

  const appendDetailRow = useCallback(() => {
    focusNewRowRef.current = true;
    append(buildEmptyDetailRow());
  }, [append, buildEmptyDetailRow]);

  useEffect(() => {
    if (!focusNewRowRef.current) return;
    focusNewRowRef.current = false;
    document
      .querySelector(
        // The Item Description picker's input carries its own field's name.
        `input[name="requisitionDetails.${fields.length - 1}.productLabel"]`
      )
      ?.focus();
  }, [fields.length]);

  const detailHeadings = getRequisitionDetailHeadings({
    control,
    setValue,
    trigger,
    // Same check the schema and the payload use.
    isUnitPriceRequired: !isStockRequisitionType(watchedType),
    unitOptions: uomRes?.data,
    getRowIndex: (row) => fields.findIndex((field) => field.id === row.id),
    rowCount: fields.length,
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
