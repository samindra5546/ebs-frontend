// --- third-party packages ---
import React, { useState, useEffect, Fragment } from 'react';
import {
  Button,
  Table,
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { MdAddCircle, MdRemoveCircle, MdDelete } from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';
import { buildDimensionItem } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { postingKeyTypes } from '@accounting/utils/constants';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { toPositiveIntOrNull } from '@accounting/utils/other-text';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import ExistingInvoicePreview from './ExistingInvoicePreview';
import { transactionDataTransform } from './voucherMapPreview';

/** This screen's rows read naturally in particular-name order. */
const PARTICULAR_SORT_KEY = 'voucherParticularName';

/**
 * Where a GL's Default Value options come from, per recon party type.
 *
 * Replaces a `switch` on `data?.reconGLType` - a field a GlCode option does not
 * have. It reports the party type as `reconGLFor` (confirmed against a real
 * option: `{ isReconGL: false, reconGLFor: 4 }`), which is the field every
 * other consumer reads: Voucher365's handleCOA_detail, useVoucherAccounts and
 * Helpers365/reconDropdownUrl.js. Reading the wrong name meant the switch
 * matched nothing, fell to `default`, cleared the options, and left Default
 * Value permanently readOnly.
 *
 * Keyed by PARSED int, as every other call site does - the value is a number
 * here, but a `switch`/=== would silently miss a string from another source.
 *
 * This page needs a SUPERSET of Helpers365/reconDropdownUrl.js's map - it also
 * offers GL and Gateway, and its Vendor/Customer lists come from the
 * *WithReconGls endpoints rather than the plain party dropdowns - so it cannot
 * simply import that one. Adding a type here must also add its response shape
 * to `setDynamicAccountList`, or the fetch succeeds and every row is filtered
 * away as unmapped.
 */
const RECON_OPTION_URL = {
  [postingKeyTypes.GL]: () =>
    `${API.GlCode}?allowedTransaction=a&getAll=true&isReconGL=true&isPrivateGl=true`,
  [postingKeyTypes.Bank]: () => API.DROPDOWN_ACCOUNT,
  [postingKeyTypes.Gateway]: () => API.GATEWAY_DD,
  [postingKeyTypes.Vendor]: (type) =>
    `${API.SUPPLIER_INDICATOR_LIST}?type=${type}`,
  [postingKeyTypes.Customer]: (type) =>
    `${API.CUSTOMER_INDICATOR_LIST}?type=${type}`,
  [postingKeyTypes.Employee]: () =>
    `${API.EMPLOYEE_DD}?hasReconGL=true&active=true`
};

/**
 * Required marker for the New Map table headers.
 *
 * The header is the only label those cells have — `fieldsInsideTable`'s
 * `required` flag is never passed to `CommonInputFields` here, so an asterisk
 * on the input itself has nothing to attach to.
 */
/**
 * A field's `disabled` for one row - flat boolean or per-row predicate.
 *
 * Needed in TWO places, which is the whole point of having it once:
 * `CommonInputFields` takes `disabled` for text inputs, but a
 * searchableDropdown routes through AccReactSelectInputController, which
 * declares a fixed prop list with NO `...rest` - so a `disabled` prop there is
 * silently dropped and only `readOnly` becomes `isDisabled`. Both call sites
 * read this, so a field can never end up disabled as text and live as a
 * dropdown.
 */
const resolveDisabled = (field, index) =>
  typeof field?.disabled === 'function'
    ? field.disabled(index)
    : !!field?.disabled;

const RequiredMark = ({ title = 'Required' }) => (
  <span className="text-danger ms-1" title={title}>
    *
  </span>
);

const VoucherTypeParticularMapCreate = () => {
  const { hasAddPermission } = useAccessPermission();

  const [deletableData, setDeletableData] = useState([]);
  const [previewNarration, setPreviewNarration] = useState('');
  const [existingMap, setExistingMap] = useState([]);
  const [
    mappedCModuleWiseTransactionDetails,
    setMappedCModuleWiseTransactionDetails
  ] = useState([]);

  const { VOUCHER_TYPE_PARTICULAR, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const voucherTypeParticularItemSchema = yup.object().shape({
    // Back in the contract, but OPTIONAL now - a row's Chart of Account can be
    // left for the Voucher Wise GL Map screen to assign instead, so requiring
    // it here would block a submit the backend accepts. `accountCode` is
    // auto-filled from whichever GL is picked, so it follows the same rule.
    accountCode: yup.string().trim().nullable(),
    chartOfAccountId: yup.string().trim().nullable(),
    glText: yup.string().trim().required('Required field'),
    // Same nullable-number shape as reconciliationReportColumn below, but
    // required: the transform turns an empty selection into null (never
    // undefined, which yup's object cast would DROP from the payload), and
    // required() then rejects that null.
    accTypeId: yup
      .number()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === '' ||
        originalValue === null ||
        originalValue === undefined
          ? null
          : Number(originalValue)
      )
      .required('Select an account type'),
    amountProperty: yup.string().trim().required('Required field'),
    // Optional on its own, but mandatory once the row's Identifier Required
    // checkbox is on — there is nothing to identify the row by otherwise.
    identifierProperty: yup
      .string()
      .trim()
      .nullable()
      .when('isIdentifierRequired', {
        is: true,
        then: (schema) =>
          schema.required('Required when Identifier Required is checked'),
        otherwise: (schema) => schema.nullable()
      }),
    isDebit: yup.boolean(),
    isIdentifierRequired: yup.boolean(),
    // Nullable numeric id. Same shape as `defaultValue` below - the transform
    // returns null (never undefined) for an empty selection, because yup's
    // object cast DROPS any key whose own cast returns undefined, which would
    // take the field out of the payload instead of sending it as null.
    reconciliationReportColumn: yup
      .number()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === '' ||
        originalValue === null ||
        originalValue === undefined
          ? null
          : Number(originalValue)
      ),
    /**
     * A GUID, so `string()` - NOT `number()`.
     *
     * This was `yup.number()` with a `Number(originalValue)` transform, which
     * on a GUID casts to NaN and makes yup THROW
     * ("must be a `number` type, but the final value was: `NaN`"). Verified
     * against the installed yup 1.7.1. Since the whole submit runs through the
     * resolver, picking a Default Value would have blocked the form with an
     * error nothing on screen could clear - the exact int-ID -> GUID trap in
     * .claude/memory/api-payload-guards.md. It only went unnoticed because the
     * column was commented out, so nothing ever set the field.
     *
     * Optional: only a recon GL offers a Default Value list at all.
     */
    defaultValue: yup
      .string()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === '' || originalValue === undefined
          ? null
          : originalValue
      )
  });

  const voucherTypeParticularSchema = yup
    .object({
      voucherTypeId: yup.string().trim().required('Select a voucher type'),
      voucherParticularListDtos: yup
        .array()
        .of(voucherTypeParticularItemSchema)
        .required()
    })
    .required();

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(voucherTypeParticularSchema),
    defaultValues: {
      voucherTypeId: '',
      voucherParticularListDtos: []
    }
  });

  // small state to force rerender of default dropdowns when options array changes
  const [optionsVersion, setOptionsVersion] = useState({});
  const bumpOptionsVersion = (index) =>
    setOptionsVersion((s) => ({ ...s, [index]: (s[index] || 0) + 1 }));

  const handleNewRow = () => {
    append({
      voucherParticularId: '',
      reconGlId: '',
      reconGlOptions: [],
      particularOptions: [],
      defaultValueOptions: [],
      isReceivedFromPayload: false,
      defaultValue: null,
      accountCode: '',
      glText: '',
      accTypeId: null,
      amountProperty: '',
      identifierProperty: '',
      reconciliationReportColumn: null
    });
  };

  const clearDefaultOptionsForIndex = async (index) => {
    setValue(`voucherParticularListDtos[${index}].defaultValue`, null, {
      shouldDirty: true,
      shouldTouch: true
    });
    setValue(`voucherParticularListDtos[${index}].defaultValueOptions`, [], {
      shouldDirty: true,
      shouldTouch: true
    });

    bumpOptionsVersion(index);
  };

  // clears (and, if a value is given, reloads options for) every dimension
  // whose parentId matches this dimension — mirrors Journals.jsx's cascade
  const cascadeChildDimensions = (dimensionField, index, parentItemId) => {
    const genericControl = `voucherParticularListDtos[${index}].`;
    const childDims = dimensionFields.filter(
      (d) => d?.parentId === dimensionField?.id
    );

    childDims.forEach((childDim) => {
      setValue(`${genericControl}${childDim.name}`, null);
      setValue(`${genericControl}${childDim.displayFieldNameKey}`, '');

      if (parentItemId) ensureOptions(childDim.id, parentItemId);
    });
  };

  const handleChange = async (data, field, index = null) => {
    const genericControl = `voucherParticularListDtos[${index}].`;

    // null data block
    if (isEmptyObject(data)) {
      if (field?.name === 'chartOfAccountId') {
        setValue(`${genericControl}accountCode`, null);
        setValue(`${genericControl}chartOfAccountId`, null);
        // Cleared too, not left behind: with no account to derive it from the
        // field re-enables, and a stale type would then look hand-picked.
        setValue(`${genericControl}accTypeId`, null, { shouldDirty: true });
        // setValue(`${genericControl}accountNo`, '');
        clearDefaultOptionsForIndex(index);
      } else if (field?.isDynamic) {
        setValue(`${genericControl}${field?.name}`, null);
        setValue(`${genericControl}${field?.displayFieldNameKey}`, '');
        cascadeChildDimensions(field, index, null);
      } else {
        setValue(`${genericControl}${field?.name}`, null);
      }
      return;
    }

    //top most field
    if (field?.name === 'voucherTypeId') {
      setPreviewNarration(data?.name ?? '');
      setValue('voucherTypeId', data?.id ?? data);
      return;
    }

    // COA field in the table
    if (field?.name === 'chartOfAccountId' && index !== null) {
      setValue(`${genericControl}accountCode`, data?.accountCode);
      setValue(`${genericControl}chartOfAccountId`, data?.id);
      // The GL owns its account type - see the field's `disabled` note. Set
      // with shouldValidate so the row's "Select an account type" error, if it
      // was on screen, clears the moment an account supplies one.
      setValue(`${genericControl}accTypeId`, data?.accTypeId ?? null, {
        shouldDirty: true,
        shouldValidate: true
      });
      // setValue(`${genericControl}accountNo`, data?.accountNo ?? '');

      await clearDefaultOptionsForIndex(index);

      // Only a recon GL offers a Default Value list. The gate stays: an
      // ordinary GL comes back as { isReconGL: false, reconGLFor: 4 }, and
      // reconGLFor alone would read that as "GL type" and wrongly offer the
      // whole recon-GL list for every plain account.
      if (!data?.isReconGL) return;

      // THE BUG: this used to read `data?.reconGLType`, which a GlCode option
      // does not have - the party type is `reconGLFor` (the field
      // Voucher365's handleCOA_detail, useVoucherAccounts and
      // Helpers365/reconDropdownUrl.js all read). So the old `switch` ran but
      // matched nothing and fell to `default`, which cleared the options and
      // left Default Value permanently readOnly.
      const reconType = parseInt(data?.reconGLFor);
      const buildReconUrl = RECON_OPTION_URL[reconType];

      // A recon party type with no list of its own: nothing to offer, and the
      // options were already cleared above.
      if (!buildReconUrl) return;

      const reqURL = buildReconUrl(reconType);

      //check local cache
      if (apiCache.has(reqURL)) {
        const cached = apiCache.get(reqURL);
        setDynamicAccountList(cached, index, reconType);
        return;
      }

      //if not in local cache
      try {
        const response = await accountingAxiosInstance.get(reqURL);
        const respData = response?.data?.data || [];
        setApiCache((prev) => {
          const m = new Map(prev);
          m.set(reqURL, respData);
          return m;
        });
        setDynamicAccountList(respData, index, reconType);
      } catch (err) {
        console.error('Error fetching recon list', err);
        await clearDefaultOptionsForIndex(index);
      }
      return;
    }

    // dynamic company-dimension field in the table
    if (field?.isDynamic && index !== null) {
      const itemId = data?.id ?? data;
      setValue(`${genericControl}${field?.name}`, itemId);
      setValue(
        `${genericControl}${field?.displayFieldNameKey}`,
        data?.name ?? ''
      );
      cascadeChildDimensions(field, index, itemId);
      return;
    }

    // other fields in the table (checkboxes etc.)
    setValue(`${genericControl}${field?.name}`, data?.id ?? data);
  };

  const setDynamicAccountList = (respData, index, reconGlType) => {
    const dynamicAccountList = (respData || [])
      .map((item) => {
        if (reconGlType === postingKeyTypes.Vendor)
          return {
            // code: `${item?.supplierCode} ${item?.supplierName}`,
            name: `(${item?.supplierCode}) ${item?.supplierName}`,
            id: item?.id,
            // indicatorDropdown: item?.indicatorDropdown,
            type: reconGlType
          };
        if (reconGlType === postingKeyTypes.Customer)
          return {
            // code: `${item?.customerCode} ${item?.customerName}`,
            name: `(${item?.customerCode}) ${item?.customerName}`,
            id: item?.id,
            // indicatorDropdown: item?.indicatorDropdown,
            type: reconGlType
          };
        if (reconGlType === postingKeyTypes.Bank)
          return {
            // code: `${item?.code} ${item?.name}`,
            name: `(${item?.code}) ${item?.name}`,
            id: item?.id,
            indicatorDropdown: [],
            type: reconGlType
          };
        if (reconGlType === postingKeyTypes.Gateway)
          return {
            // code: `${item?.code} ${item?.name}`,
            name: `(${item?.code}) ${item?.name}`,
            id: item?.id,
            indicatorDropdown: [],
            type: reconGlType
          };
        if (reconGlType === postingKeyTypes.Employee)
          return {
            name: item?.code ? `(${item?.code}) ${item?.name}` : item?.name,
            id: item?.id,
            indicatorDropdown: [],
            type: reconGlType
          };
        if (reconGlType === postingKeyTypes.GL)
          return {
            // code: `${item?.accountNo} ${item?.accName}`,
            name: `(${item?.accountNo}) ${item?.accName}`,
            id: item?.id,
            indicatorDropdown: [],
            type: reconGlType
          };
        return null;
      })
      .filter(Boolean);

    setValue(
      `voucherParticularListDtos[${index}].defaultValueOptions`,
      dynamicAccountList
    );
    bumpOptionsVersion(index);
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'voucherParticularListDtos'
  });

  const { data: operationVoucherTypeList, isLoading: isLoadingMap } = useGET(
    `${API.GET_OPERATION_TYPE_MAP}?voucherTypeId=${watch('voucherTypeId')}`,
    null,
    Boolean(watch('voucherTypeId'))
  );

  const { data: coaResp } = useGET(
    `${API.GlCode}?allowedTransaction=a&getAll=true&isPrivateGl=true`
  );

  // Reconciliation-report column this particular maps to. Optional: a row that
  // does not feed the recon report simply leaves it null.
  const { data: reconReportColResp } = useGET(`${API.RECON_REPORT_COL_DD}`);
  const reconReportColOptions = reconReportColResp?.data ?? [];

  // Account Type (Asset / Liability / Equity / ...). Already shaped as
  // { id, name } by the endpoint, which is exactly what the table's
  // searchableDropdown reads via labelKey/valueKey - no mapping needed.
  const { data: accTypeResp } = useGET(`${API.GetDropdownForAccTypes}`);
  const accTypeOptions = accTypeResp?.data ?? [];

  const { dimensionFields } = useCompanyDimensions();
  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  const STATIC_ID = 12345000;

  const coaOptions =
    coaResp?.data?.map((c) => ({
      ...c,
      id: c?.id === 0 ? STATIC_ID : c?.id,
      name:
        c?.accountNo && c?.accName
          ? `${c.accountNo} - ${c.accName}`
          : c?.accName || c?.accountNo || 'Unknown'
    })) ?? [];

  useEffect(() => {
    const temp = transactionDataTransform(
      operationVoucherTypeList?.data,
      dimensionFields,
      PARTICULAR_SORT_KEY
    );
    setExistingMap(temp);
    setMappedCModuleWiseTransactionDetails(temp);
  }, [operationVoucherTypeList, dimensionFields]);

  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}`
  );
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item?.id,
      name: `${item?.name} - (${item?.code})`
    })) ?? [];

  const fnClear = () => {
    reset({ voucherParticularListDtos: [] });
    setDeletableData([]);
    setExistingMap([]);
    setMappedCModuleWiseTransactionDetails([]);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    fnClear();
  };

  /**
   * `chartofAccountId` and `accountCode` are back in the contract (2026-09-16),
   * both optional - a row may be saved with no GL and mapped later from the
   * Voucher Wise GL Map screen.
   *
   * ⚠ `chartofAccountId` - lowercase `o` in "of". That is the spelling the API
   * uses in BOTH directions (the GET's rows and this payload). The FORM field
   * is `chartOfAccountId` with a capital O, which is what every handler in this
   * file already reads, so the two are bridged here rather than renaming the
   * field and its whole support chain.
   *
   * `reconGLFor` is NOT sent: it is absent from the payload contract, and it
   * was never a form field either - it is read off the selected GL option to
   * decide which Default Value list to load (see RECON_OPTION_URL).
   *
   * Note this function runs over BOTH shapes: new rows from the form
   * (`chartOfAccountId`) and deleted rows straight from the API
   * (`chartofAccountId`), so it accepts either spelling on the way in.
   */
  const sanitizeParticularItem = (item) => ({
    id: item?.id === STATIC_ID ? null : item?.id || null,
    chartofAccountId: item?.chartOfAccountId ?? item?.chartofAccountId ?? null,
    accountCode: item?.accountCode?.trim() || null,
    glText: item?.glText?.trim() || null,
    // toPositiveIntOrNull for the same reason as reconciliationReportColumn
    // below: the ids are real positive integers, and the strict helper rejects
    // anything else outright instead of truncating it.
    accTypeId: toPositiveIntOrNull(item?.accTypeId),

    isDebit: !!item?.isDebit,
    isIdentifierRequired: !!item?.isIdentifierRequired,
    // Set from the Default Value column when the row's COA is a recon GL;
    // null otherwise. A row in `deletedItems` carries whatever the saved
    // record had, which is what should go back.
    defaultValue: item?.defaultValue || null,
    amountProperty: item?.amountProperty?.trim() || null,
    // Only meaningful when the row requires an identifier. Forced to null
    // otherwise, so a value typed before the box was unchecked can never be
    // submitted — the UI clears it too, this is the guarantee at the wire.
    identifierProperty: item?.isIdentifierRequired
      ? item?.identifierProperty?.trim() || null
      : null,
    // Nullable column mapping - null when the row does not feed the recon
    // report. Sent on addedItems AND deletedItems, since both are built here.
    // The GET returns this same key for the selected value (plus
    // `reconciliationReportColumnName` for display), so the form field, the
    // payload and the reload all share one name.
    // toPositiveIntOrNull, not parseToIntOrNull: the ids are real numbers, and
    // the strict helper turns anything that is not a positive integer into
    // null rather than truncating it (parseInt('1.5') -> 1, parseInt('12abc')
    // -> 12). There is no id 0, so rejecting it is correct.
    reconciliationReportColumn: toPositiveIntOrNull(
      item?.reconciliationReportColumn
    ),
    dimensionItem: buildDimensionItem(item)
  });

  const sanitizeFormData = (formData) => ({
    voucherTypeId: formData?.voucherTypeId,
    addedItems: (formData?.voucherParticularListDtos || []).map((item) => {
      const { id, ...rest } = sanitizeParticularItem(item);
      return rest;
    }),
    deletedItems: (formData?.deletedItems || []).map(sanitizeParticularItem)
  });

  const onSubmit = (data) => {
    data.deletedItems = deletableData;
    const formData = sanitizeFormData(data);
    // console.log(formData);
    if (
      (formData?.deletedItems?.length || 0) > 0 ||
      (formData?.addedItems?.length || 0) > 0
    ) {
      mutate(formData);
    } else notifyError('At least one row must be selected!');
  };

  const addEndPint = API.ADD_VOUCHER_TYPE_AND_CHART_OF_ACCOUNT_MAP;
  const { mutate, isLoading } = usePost(addEndPint, onSuccess);

  const fieldsOutsideTable = [
    {
      label: 'Voucher Type',
      name: 'voucherTypeId',
      options: VoucherTypeOptions
    }
  ];

  const fieldsInsideTable = [
    // Restored (2026-09-16). They were dropped when `glText`/`accTypeId` were
    // introduced; the backend takes them again, now optional. Their support
    // chain was deliberately left intact behind the comments - handleChange's
    // COA branch, RECON_OPTION_URL, setDynamicAccountList,
    // clearDefaultOptionsForIndex, apiCache, optionsVersion - so this is just
    // the two blocks plus their matching <th>s coming back.
    //
    // Read-only: filled by handleChange from the picked GL's own accountCode,
    // never typed.
    {
      label: 'Account Code',
      name: 'accountCode',
      type: 'text',
      placeholder: 'Auto-fill',
      disabled: true,
      styles: { width: '100px' }
    },
    {
      label: 'Chart of Account',
      name: 'chartOfAccountId',
      type: 'searchableDropdown',
      options: coaOptions,
      styles: { minWidth: '250px' }
    },
    {
      label: 'GL Text',
      name: 'glText',
      type: 'text',
      placeholder: 'Enter GL text',
      required: true,
      styles: { minWidth: '160px' }
    },
    {
      label: 'Account Type',
      name: 'accTypeId',
      type: 'searchableDropdown',
      options: accTypeOptions,
      styles: { minWidth: '180px' },
      /**
       * A real GL already HAS an account type, so once a Chart of Account is
       * picked this is read from it rather than chosen - otherwise the row
       * could claim Asset while the account is an Expense.
       *
       * Per-row predicate: Chart of Account is optional, and a row left
       * without one still needs Account Type picked by hand (that is the
       * glText route, where there is no account to derive it from).
       *
       * `ChartOfParentAccount/DropdownForAccTypes` and the local
       * `ChartOfAccounts` constant carry the same five ids, so the derived
       * value always resolves to a label in `accTypeOptions`.
       *
       * Keyed on the COA alone, deliberately. `accTypeId` is required, so an
       * account carrying no accTypeId would leave this disabled AND empty -
       * but that is not a dead end: de-selecting the Chart of Account clears
       * this field and re-enables it, the same escape Default Value has. One
       * condition, one predictable rule; anything extra would let the field
       * flip back to enabled while a COA was still selected.
       */
      disabled: (index) =>
        !!watch(`voucherParticularListDtos.${index}.chartOfAccountId`)
    },
    // Dynamic company dimensions (replaces the previous static Department/
    // Airport/POS/SBU/Service Line/Financial Center fields) — same source
    // as single-voucher entry (see useCompanyDimensions), one dropdown per
    // configured dimension, cascading child options via ensureOptions.
    ...dimensionFields.map((dim) => ({
      label: dim.label,
      name: dim.name,
      type: 'searchableDropdown',
      isDynamic: true,
      id: dim.id,
      parentId: dim.parentId,
      displayFieldNameKey: dim.displayFieldNameKey,
      styles: { minWidth: '150px' },
      getOptions: (index) =>
        getOptions(
          dim.id,
          dim.parentId
            ? watch(
                `voucherParticularListDtos.${index}.dimension_${dim.parentId}`
              )
            : null
        )
    })),
    {
      label: 'Is Debit',
      name: 'isDebit',
      type: 'checkbox',
      styles: { maxWidth: '120px' }
    },
    {
      label: 'Identifier Required',
      name: 'isIdentifierRequired',
      type: 'checkbox',
      styles: { maxWidth: '120px' },
      // Unchecking must not leave a stale identifier behind — the field is
      // about to be disabled, so the user could no longer clear it themselves.
      onCheckedChange: (checked, index) => {
        if (!checked) {
          setValue(
            `voucherParticularListDtos[${index}].identifierProperty`,
            '',
            {
              shouldValidate: true
            }
          );
        }
      }
    },
    /**
     * Default Value - restored with Chart of Account, which is its source.
     *
     * Picking a COA runs handleChange's recon branch: an ordinary GL returns
     * early, a recon GL resolves its party type through RECON_OPTION_URL and
     * fills this row's `defaultValueOptions`. So the dropdown is only
     * selectable for a recon GL - the renderer's `readOnly` derives from
     * `getOptions(index)?.length`, which is empty until then. No extra gate
     * needed here.
     */
    {
      label: 'Default Value',
      name: 'defaultValue',
      type: 'searchableDropdown',
      styles: { minWidth: '200px' },
      getOptions: (index) =>
        watch(`voucherParticularListDtos.${index}.defaultValueOptions`) || []
    },
    {
      label: 'Amount Property',
      name: 'amountProperty',
      type: 'text',
      placeholder: 'Enter amount property',
      required: true,
      styles: { minWidth: '160px' }
    },
    {
      label: 'Identifier Property',
      name: 'identifierProperty',
      type: 'text',
      placeholder: 'Enter identifier property',
      styles: { minWidth: '160px' },
      // Per-row, so `disabled` is a function of the row index rather than a
      // flat boolean — only usable once that row's Identifier Required is on.
      disabled: (index) =>
        !watch(`voucherParticularListDtos[${index}].isIdentifierRequired`)
    },
    {
      label: 'Recon Report Col',
      name: 'reconciliationReportColumn',
      type: 'searchableDropdown',
      options: reconReportColOptions,
      styles: { minWidth: '200px' }
    }
  ];

  const [apiCache, setApiCache] = useState(new Map());

  const handleIndividualDelete = (data) => {
    setDeletableData((prev) => [...prev, ...[data]]);
    const remainingMap = existingMap?.filter((item) => item?.id !== data?.id);
    const temp = transactionDataTransform(
      remainingMap,
      dimensionFields,
      PARTICULAR_SORT_KEY
    );
    setExistingMap(temp);
    setMappedCModuleWiseTransactionDetails(temp);
  };

  const headings = [
    { label: 'Account Code', key: 'accountCode' },
    { label: 'Account Number', key: 'accountNo' },
    { label: 'Account Name', key: 'accountName' },
    { label: 'GL Text', key: 'glText' },
    {
      label: 'Account Type',
      // Same shape as Recon Report Col below: prefer a name the GET ships, and
      // fall back to resolving the id against the dropdown for a row that
      // carries only the value. String()-compared so an int and a GUID match.
      key: 'accTypeName',
      render: (v, item) =>
        v ??
        accTypeOptions.find((o) => String(o?.id) === String(item?.accTypeId))
          ?.name ??
        ''
    },
    ...dimensionFields.map((dim) => ({
      label: dim.label,
      key: dim.displayFieldNameKey
    })),
    {
      label: 'Is Debit',
      key: 'isDebit',
      render: (v) => (v ? 'Debit' : 'Credit')
    },
    {
      label: 'Identifier Required',
      key: 'isIdentifierRequired',
      render: (v) => (v ? '🟢 Yes' : '🟤 No')
    },
    {
      // The GET ships `defaultValueName` for display alongside the GUID in
      // `defaultValue` - same name/value pairing as Account Type and Recon
      // Report Col above, so the same shape is used.
      label: 'Default Value',
      key: 'defaultValueName'
    },
    { label: 'Amount Property', key: 'amountProperty' },
    { label: 'Identifier Property', key: 'identifierProperty' },
    {
      label: 'Recon Report Col',
      // The GET ships `reconciliationReportColumnName` alongside the value, so
      // no options lookup is needed here. The fallback covers a row that
      // carries the value but no name (older records, or the name not yet
      // populated) - String()-compared so an int id and a GUID both match.
      key: 'reconciliationReportColumnName',
      render: (v, item) =>
        v ??
        reconReportColOptions.find(
          (o) => String(o?.id) === String(item?.reconciliationReportColumn)
        )?.name ??
        ''
    }
  ];

  const actionIcons = [
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleIndividualDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  const [accordionKey, setAccordionKey] = useState(null);
  const [accordionPreview, setAccordionPreview] = useState(null);

  useEffect(() => {
    if (watch('voucherTypeId')) setAccordionKey('0');
    else {
      setAccordionKey(null);
      setAccordionPreview(null);
    }
  }, [watch('voucherTypeId')]);

  return (
    <>
      <AccPageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={VOUCHER_TYPE_PARTICULAR}
      />

      {hasAddPermission ? (
        <div className="card">
          <div className="card-body">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="row mx-2 d-flex align-items-center justify-content-end">
                {fieldsOutsideTable.map((field, index) => (
                  <div className="col-xl-6" key={index}>
                    <CommonInputFields
                      name={field?.name}
                      label={field?.label}
                      options={field?.options}
                      onChangeHandler={(data) => handleChange(data, field)}
                      errors={errors}
                      control={control}
                      type={'searchableDropdown'}
                      labelKey={'name'}
                      valueKey={'id'}
                      floatingLabel={false}
                      required={true}
                      isClearable={true}
                      optionMaxWidth={'400px'}
                    />
                  </div>
                ))}
              </div>

              <div className="row p-2">
                <Accordion
                  activeKey={accordionKey}
                  onSelect={(key) => setAccordionKey(key)}>
                  <AccordionItem eventKey="0">
                    <AccordionHeader>
                      <span className="fs-5 fw-bold">
                        Existing {VOUCHER_TYPE_PARTICULAR}
                      </span>
                    </AccordionHeader>
                    <AccordionBody>
                      {watch('voucherTypeId') && (
                        <CommonTable
                          headings={headings}
                          data={existingMap || []}
                          isLoading={isLoadingMap}
                          page={1}
                          size={20}
                          actionIcons={actionIcons}
                          isActionSticky={true}
                          disablePagination={true}
                        />
                      )}
                    </AccordionBody>
                  </AccordionItem>
                </Accordion>
              </div>

              <ExistingInvoicePreview
                details={mappedCModuleWiseTransactionDetails}
                narration={previewNarration}
                activeKey={accordionPreview}
                onSelect={(key) => setAccordionPreview(key)}
                isLoading={isLoading}
                // glText is one of the columns this screen edits, so the
                // preview shows it. VoucherWiseGLmap leaves it off.
                showGlText
              />

              <div className="row ps-2 pe-2">
                <h4 className="card-title">New Map</h4>
                <div className="table-scroll-wrapper">
                  <Table
                    className="primary-table-bordered table-bordered"
                    responsive>
                    <thead className="thead-primary">
                      <tr className="bg-primary">
                        {/* Code / Chart of Account: restored in lockstep with
                            fieldsInsideTable - this <thead> is hand-written, so
                            a column and its <th> have to be added or removed
                            together or every later cell shifts.
                            No <RequiredMark /> on Chart of Account any more:
                            it is optional now, and the asterisk it used to
                            carry would promise a rule the schema no longer
                            enforces. */}
                        <th>Code</th>
                        <th>Chart of Account</th>
                        <th>
                          GL Text
                          <RequiredMark />
                        </th>
                        <th>
                          Account Type
                          <RequiredMark />
                        </th>
                        {dimensionFields.map((dim) => (
                          <th key={dim?.id}>{dim?.label}</th>
                        ))}
                        <th>Is Debit</th>
                        <th>Identifier Required</th>
                        <th>Default Value</th>
                        <th>
                          Amount Property
                          <RequiredMark />
                        </th>
                        <th>
                          Identifier Property
                          <RequiredMark title="Required when Identifier Required is checked" />
                        </th>
                        {/* This <thead> is hand-written, NOT generated from
                            fieldsInsideTable - a new field there needs its <th>
                            added here too or every cell after it shifts left. */}
                        <th>Recon Report Col</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map((item, index) => (
                        <React.Fragment key={item.id}>
                          <tr>
                            {fieldsInsideTable.map((field, locIndex) => (
                              <td key={locIndex}>
                                <div style={{ ...field?.styles }}>
                                  <CommonInputFields
                                    name={`voucherParticularListDtos[${index}].${field?.name}`}
                                    nestedData
                                    errors={errors}
                                    control={control}
                                    type={field?.type}
                                    placeholder={field.placeholder}
                                    noBottomMargin
                                    // `disabled` may be a per-row predicate
                                    // (Identifier Property) or a flat boolean.
                                    disabled={resolveDisabled(field, index)}
                                    key={
                                      field?.name === 'defaultValue'
                                        ? `default-${index}-${optionsVersion[index] || 0}`
                                        : undefined
                                    }
                                    {...(field?.type === 'searchableDropdown'
                                      ? {
                                          options: field?.getOptions
                                            ? field.getOptions(index)
                                            : field?.options,
                                          onChangeHandler: (data) =>
                                            handleChange(data, field, index),

                                          labelKey: 'name',
                                          valueKey: 'id',
                                          isClearable: true,
                                          optionMaxWidth: '400px',
                                          // The field's own disabled rule
                                          // FIRST, then the "no options to
                                          // offer" fallback.
                                          readOnly:
                                            resolveDisabled(field, index) ||
                                            !(field?.name === 'chartOfAccountId'
                                              ? coaOptions?.length
                                              : field?.getOptions
                                                ? field.getOptions(index)
                                                    ?.length
                                                : field?.options?.length)
                                        }
                                      : {
                                          // CustomCheckbox forwards the new
                                          // boolean to `onChange`; only the
                                          // Identifier Required box defines one.
                                          onChange: field?.onCheckedChange
                                            ? (checked) =>
                                                field.onCheckedChange(
                                                  checked,
                                                  index
                                                )
                                            : undefined,
                                          text:
                                            field?.type === 'checkbox'
                                              ? watch(
                                                  `voucherParticularListDtos[${index}].${field?.name}`
                                                )
                                                ? 'Yes'
                                                : 'No'
                                              : undefined
                                        })}
                                  />
                                </div>
                              </td>
                            ))}

                            <td>
                              <div
                                style={{
                                  maxWidth: '50px',
                                  display: 'flex',
                                  justifyContent: 'center',
                                  alignItems: 'center'
                                }}>
                                <Button
                                  onClick={() => remove(index)}
                                  className="p-0 m-0"
                                  variant="none">
                                  <MdRemoveCircle
                                    style={{
                                      fontSize: '30px',
                                      color: 'red'
                                    }}
                                  />
                                </Button>
                              </div>
                            </td>
                          </tr>

                          {errors?.voucherParticularListDtos?.[index]?.root && (
                            <tr>
                              <td colSpan={8}>
                                <p className="text-danger m-0 ps-2">
                                  {
                                    errors.voucherParticularListDtos[index].root
                                      .message
                                  }
                                </p>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </Table>
                </div>

                <div className="row mt-2">
                  <div className="d-flex justify-content-end">
                    <Button
                      type="button"
                      style={{
                        justifyContent: 'center',
                        alignItems: 'center',
                        display: 'flex',
                        border: '1px solid green'
                      }}
                      variant="none"
                      onClick={handleNewRow}>
                      <MdAddCircle
                        style={{
                          width: '30px',
                          height: '30px',
                          color: 'green'
                        }}
                      />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button
                    type="reset"
                    variant="danger"
                    onClick={fnClear}
                    disabled={isLoading || !isDirty}>
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    variant="success"
                    disabled={isLoading || !isDirty}>
                    Save
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <UnauthorizedError />
      )}
    </>
  );
};

export default VoucherTypeParticularMapCreate;
