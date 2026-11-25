// --- third-party packages ---
import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import get from 'lodash/get';
import { Button, Table } from 'react-bootstrap';
import { useFieldArray, useFormState, useWatch } from 'react-hook-form';
import {
  MdAddCircle,
  MdAttachFile,
  MdClose,
  MdDelete,
  MdRemoveCircle
} from 'react-icons/md';
import { toast } from 'react-toastify';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { resolveCurrencyCode } from '@accounting/utils/branchCurrency';
import { reconGlTypes } from '@accounting/utils/constants';
import formatDate from '@accounting/utils/formatDate';
import { convertAmountToWords } from '@accounting/utils/numberToWordsBD';
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import CommonInputFields from '../common/CommonInputFields';
import CommonTooltip from '../common/CommonTooltip';
import useDimensionOptions from '../DynamicDimensions/useDimensionOptions';
import { countBatchBankLedgers } from './Helpers365/bankReference';
import BankReferenceNote from './Helpers365/BankReferenceNote';
import {
  defaultRowIsIgnore,
  singleTransaction
} from './Helpers365/initialConfiguration';
import { VOUCHER_RULE_ERROR_KEY } from './Helpers365/multiVoucherValidation';
import OverlayInput from './Helpers365/OverlayInput';
import {
  buildReconDropdownUrl,
  hasReconDropdown
} from './Helpers365/reconDropdownUrl';
import RowAttachmentModal from './Helpers365/RowAttachmentModal';
import useNoMappedReconAccountAlert from './Helpers365/useNoMappedReconAccountAlert';
import './Helpers365/__common_styles_365.css';

function Voucher365({
  control,
  errors,
  watch,
  getValues,
  setValue,
  trigger,
  currentIndex = null,
  activeOverlay,
  setActiveOverlay,
  dimensionFields = [],
  onDeleteVoucher,
  canDeleteVoucher,
  scePool = [],
  addToScePool
}) {
  // console.log(dimensionFields);

  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  // const branch = getActiveBranch();
  const rowIndexKey = `moduleWiseTransactions.${currentIndex}`;

  const [selectedVoucherDate, selectedVoucherType] = useWatch({
    name: [`${rowIndexKey}.transDate`, `${rowIndexKey}.voucherCategoryId`],
    control
  });

  const canShow = !!selectedVoucherDate && !!selectedVoucherType;

  const accessor = (transactionIndex) => {
    return `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails.${transactionIndex}`;
  };

  // change later
  const {
    data: { data: allGLs } = {},
    isSuccess: coaLoaded,
    isError: glLoadFailed,
    error: glLoadError
  } = useGET(
    // `${API.GlCode}?getAll=true&isActive=true&isReconGL=`,
    `${API.GetGlForVoucherEntry}?transDate=${formatDate(selectedVoucherDate)}&voucherTypeId=${selectedVoucherType}`,
    null,
    canShow
  ) ?? {};

  // One toast even when several voucher accordion items mount this component —
  // the shared toastId suppresses duplicates while it is visible.
  useEffect(() => {
    if (glLoadFailed) {
      toast.error(
        glLoadError?.message || 'Failed to load GL accounts for voucher entry',
        { toastId: 'gl-for-voucher-entry-error' }
      );
    }
  }, [glLoadFailed, glLoadError]);

  // Declared up here because handleCOA_detail and the voucher-wide
  // revalidation effect further down both close over it.
  const { isSubmitted } = useFormState({ control });

  // Does a dotted field path currently hold an error? Used to keep the
  // S/C/E revalidation clear-only (see handleCOA_detail).
  const getRowError = (path) => get(errors, path);

  // The account handlers below write with bare setValue, which re-validates
  // nothing, yet two rules depend on the account while reporting on another
  // field: that side's S/C/E party (`scbId` / `offset_scbId`) and the row's
  // bank reference (`reference`, one per row for both sides - formIndex ends
  // in `offset_` on the Cr side). CLEAR-ONLY: re-checks just the fields already
  // showing an error, so a stale message drops but none is raised before
  // submit - see the note at the end of handleCOA_detail.
  const revalidateShownAccountErrors = (formIndex) => {
    const rowPath = formIndex.replace(/offset_$/, '');
    const shown = [`${formIndex}scbId`, `${rowPath}reference`].filter((path) =>
      getRowError(path)
    );
    if (shown.length) trigger(shown);
  };

  const [reconGLdropDownURL, setReconGLdropDownURL] = useState(null);
  const [attachmentModalRow, setAttachmentModalRow] = useState(null);

  const { data: reconGLoptionsList, isSuccess } = useGET(
    reconGLdropDownURL?.url,
    null,
    !!reconGLdropDownURL?.url
  );

  const availableReconGLs =
    reconGLoptionsList?.data?.map((gl) => ({
      ...gl,
      id: gl?.id,
      name: `${gl?.name} (${gl?.code})`,
      // Stamp the party TYPE (Vendor/Customer/Bank/Employee) this option came
      // from onto the option itself. addToScePool pushes items in verbatim,
      // so once this item is reused from scePool by a NON-recon row (which
      // has no reconGLdropDownURL of its own), reconTypeHandler can still
      // tell whether the picked id belongs in supplierId/customerId/
      // bankAccountId/employeeId - without this it has no way to know.
      reconGlFor: reconGLdropDownURL?.type ?? null
    })) || [];

  // A recon account with nothing mapped to it leaves the S/C/E control empty
  // but still required - tell the user instead of letting them hunt for it.
  useNoMappedReconAccountAlert({
    url: reconGLdropDownURL?.url,
    isSuccess,
    optionCount: availableReconGLs.length
  });

  const {
    fields: transactionRow,
    append,
    remove
  } = useFieldArray({
    control,
    name: `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails`
  });

  const transactionDetailsGlobalsList = watch(
    `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails`
  );

  const totalDrCrAmount = () => {
    let totalDrAmount = 0;
    let totalCrAmount = 0;

    let exTotalDrAmount = 0;
    let exTotalCrAmount = 0;

    transactionDetailsGlobalsList?.forEach((item) => {
      const drAmount = parseFloat(item?.drAmount) || 0;
      const crAmount = parseFloat(item?.crAmount) || 0;

      if (!isNaN(drAmount)) {
        totalDrAmount += drAmount;
      }

      if (!isNaN(crAmount)) {
        totalCrAmount += crAmount;
      }

      // Excluded totals (rows where isIgnore === true)
      if (item?.isIgnore) {
        if (!isNaN(drAmount)) {
          exTotalDrAmount += drAmount;
        }

        if (!isNaN(crAmount)) {
          exTotalCrAmount += crAmount;
        }
      }
    });

    return {
      totalDrAmount: parseFloat(totalDrAmount.toFixed(2)),
      totalCrAmount: parseFloat(totalCrAmount.toFixed(2)),
      exTotalDrAmount: parseFloat(exTotalDrAmount.toFixed(2)),
      exTotalCrAmount: parseFloat(exTotalCrAmount.toFixed(2))
    };
  };

  const calculateRemainingAmounts = (drAmount, crAmount) => {
    const diff = drAmount - crAmount;

    if (diff === 0) {
      return { remainingCrAmount: '0.00', remainingDrAmount: '0.00' };
    } else if (diff > 0) {
      return {
        remainingCrAmount: diff.toFixed(2),
        remainingDrAmount: '0.00'
      };
    } else {
      return {
        remainingCrAmount: '0.00',
        remainingDrAmount: Math.abs(diff).toFixed(2)
      };
    }
  };

  const remainingAmounts = () =>
    calculateRemainingAmounts(
      totalDrCrAmount().totalDrAmount,
      totalDrCrAmount().totalCrAmount
    );

  // const exRemainingAmounts = () =>
  //   calculateRemainingAmounts(
  //     totalDrCrAmount().exTotalDrAmount,
  //     totalDrCrAmount().exTotalCrAmount
  //   );

  // Words for this voucher's total - same converter + branch currency single
  // voucher uses. Only when Dr === Cr (the balance signal) and there is an amount.
  const amountInWords = () => {
    const { totalDrAmount, totalCrAmount } = totalDrCrAmount();
    if (totalDrAmount !== totalCrAmount || !(totalDrAmount > 0)) return '';
    return convertAmountToWords(totalDrAmount, resolveCurrencyCode());
  };

  const handleAmountInput = (e) => {
    let input = e.target.value;
    input = input
      .replace(/[^\d.]/g, '')
      .replace(/^(\d*\.)(.*)$/, (_, g1, g2) => `${g1}${g2.replace(/\./g, '')}`);
    const parts = input.split('.');
    if (parts[0].length > 13) {
      parts[0] = parts[0].slice(0, 13);
    }
    if (parts[1] && parts[1].length > 2) {
      parts[1] = parts[1].slice(0, 2);
    }
    e.target.value = parts.join('.');
  };

  // Fields every row carries regardless of Dr/Cr side - never swept by
  // clearSideFields.
  const ROW_SHARED_FIELD_KEYS = new Set([
    'id',
    'isIgnore',
    'budgetAmount',
    'drAmount',
    'crAmount',
    'attachment',
    'reference',
    // Row-level UI state, not side data - it must not be swept away as a
    // side effect of clearing a side, since this flag is what decides whether
    // that side was ever a real value in the first place.
    'suggestedSide'
  ]);

  // Wipes every field belonging to one side of a row (Dr side = unprefixed
  // Account Details/Descriptions/recon fields, Cr side = the same fields
  // under the `offset_` prefix) - covers dimension_* fields too since it
  // sweeps whatever keys currently exist on the row rather than a fixed list.
  const clearSideFields = (index, side) => {
    const rowValues = getValues(accessor(index)) || {};
    Object.keys(rowValues).forEach((key) => {
      if (ROW_SHARED_FIELD_KEYS.has(key)) return;
      const isOffsetKey = key.startsWith('offset_');
      if (side === 'cr' && !isOffsetKey) return;
      if (side === 'dr' && isOffsetKey) return;
      setValue(
        `${accessor(index)}.${key}`,
        typeof rowValues[key] === 'string' ? '' : null
      );
    });
  };

  // Row 1 may carry both Dr and Cr only while it's the lone row (the "single
  // voucher" case). The moment a 2nd row exists, row 1 stops being exempt too
  // - it already has exactly one side filled at that point, so it just
  // starts following the same Dr-XOR-Cr rule as every other row. Every row
  // is Dr-XOR-Cr: once one side has an amount, the other side's amount,
  // Account Details/Descriptions are disabled (see the `disabled` props
  // below) and cleared here so stale values can never sit in disabled fields.
  const handleDrCrInput = (index, side) => (e) => {
    handleAmountInput(e);

    // Typing in either amount cell means the user has committed to a side, so
    // a pre-filled balancing amount stops being a "suggestion" and the normal
    // Dr-XOR-Cr rule takes over again from here. Two cases, both handled by
    // the clearing below:
    //  - they edited the suggested side  -> that value is now real, so the
    //    opposite side locks.
    //  - they typed in the OTHER side    -> the suggestion is wiped along with
    //    its dependent fields, and the side they chose locks the other one.
    if (getValues(`${accessor(index)}.suggestedSide`)) {
      setValue(`${accessor(index)}.suggestedSide`, null);
    }

    if (index === 0 && transactionRow.length === 1) return;

    if (parseFloat(e.target.value) > 0) {
      const otherSide = side === 'dr' ? 'cr' : 'dr';
      setValue(`${accessor(index)}.${otherSide}Amount`, '');
      clearSideFields(index, otherSide);
    }
  };

  const firstRowDrAmount = parseFloat(watch(`${accessor(0)}.drAmount`)) || 0;
  const firstRowCrAmount = parseFloat(watch(`${accessor(0)}.crAmount`)) || 0;
  // Row 1 filled on both sides is already a complete, balanced 2-leg voucher
  // - there is nothing left to split across further rows.
  const isSingleVoucherComplete = firstRowDrAmount > 0 && firstRowCrAmount > 0;

  // A voucher must keep at least one row, so `-` is gated on row COUNT, not on
  // row position - with 2+ rows every row (including the first) is removable.
  const canRemoveRow = transactionRow.length > 1;

  // `type` decides which id field the picked S/C/E value lands in. Passed in
  // by the caller rather than read off reconGLdropDownURL here, because that
  // state only reflects whichever account is CURRENTLY wired to a recon
  // dropdown - null for a plain/non-recon row picking a value out of scePool.
  // Without this, every id field below got wiped to null for a scePool pick,
  // since `type` would be null and no fieldMap key ever matches it.
  const reconTypeHandler = (fieldName, id, code, type = null) => {
    const formIndex = fieldName?.split('scbId')[0] ?? '';

    if (!id) setValue(`${formIndex}scbId`, null);
    const fieldMap = {
      [reconGlTypes.Vendor]: 'supplierId',
      [reconGlTypes.Customer]: 'customerId',
      [reconGlTypes.Bank]: 'bankAccountId',
      [reconGlTypes.Employee]: 'employeeId',
      [reconGlTypes.Feeder]: 'feederId'
    };

    Object.entries(fieldMap).forEach(([key, targetField]) => {
      setValue(`${formIndex}${targetField}`, key === String(type) ? id : null);
    });

    setValue(`${formIndex}code`, code || '');
  };

  const searchableDropdownHandler = (
    selectedItem = { id: null, name: '', code: null },
    formField = {},
    fieldKey
  ) => {
    const { id = null, name = '', code = null } = selectedItem ?? {};
    const {
      displayFieldNameKey = null,
      name: fieldName,
      label
    } = formField ?? {};

    // if (label !== 'S / C / E') {
    if (label !== 'Sub Ledger') {
      setValue(`${fieldKey}${displayFieldNameKey}`, name);
      clearChildren(formField?.id, fieldKey);
    }

    // if (label === 'S / C / E') {
    if (label === 'Sub Ledger') {
      setValue(`${displayFieldNameKey}`, name);
      // Prefer the TYPE stamped on the selected item itself (set on every
      // availableReconGLs option, travels with it into scePool) over this
      // row's own reconGLdropDownURL - the latter is null for a plain/
      // non-recon row picking a value out of scePool, which would otherwise
      // leave supplierId/customerId/bankAccountId/employeeId all unset.
      const partyType =
        selectedItem?.reconGlFor ?? reconGLdropDownURL?.type ?? null;
      reconTypeHandler(fieldName, id, code, partyType);
      // Only pool values actually picked off a recon-linked row's own
      // dropdown - not re-pushing a value already picked from the pool on a
      // non-recon row (addToScePool dedupes by id anyway, but this keeps the
      // intent explicit: the pool is fed by recon rows only).
      if (reconGLdropDownURL?.url) {
        addToScePool?.(selectedItem);
      }
    }
  };

  const clearChildren = (parentId, fieldKey) => {
    const children = dimensionFields?.filter((d) => d?.parentId === parentId);

    children?.forEach((child) => {
      setValue(`${fieldKey}dimension_${child?.id}`, null);
      setValue(`${fieldKey}dimension_${child?.id}_name`, null);

      clearChildren(child?.id, fieldKey);
    });
  };

  const handleDimensionChange = async (dimension, value) => {
    if (!value?.id) return;

    const children = dimensionFields?.filter(
      (d) => d?.parentId === dimension?.id
    );

    await Promise.all(
      children?.map((child) => ensureOptions(child?.id, value?.id))
    );
  };

  const setDropdownURL = (reconGLType, reconGlId) => {
    const type = parseInt(reconGLType) || null;
    const url = buildReconDropdownUrl(type, reconGlId);

    setReconGLdropDownURL(url ? { url, type } : null);
  };

  const documentDate = formatDate(
    getValues(`moduleWiseTransactions.${currentIndex}.transDate`)
  );

  const coaRows = getValues(
    `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails`
  );

  useEffect(() => {
    const fetchBudgetsFromEffect = async () => {
      toast.dismiss('no-date-toast');

      const coaSet =
        coaRows?.map((row, rowIndex) => ({
          formIndex: rowIndex,
          coaId: row?.chartofAccountId || null
        })) || [];

      const budgets = await getBudget(
        coaSet?.map((row) => row.coaId)?.filter(Boolean)
      );

      const budgetMap = new Map(
        budgets?.map((b) => [b.chartOfAccountId, b.amount])
      );

      coaSet.forEach(({ formIndex, coaId }) => {
        const amount = budgetMap.get(coaId) || '0.00';

        setValue(
          `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails.${formIndex}.budgetAmount`,
          amount
        );
      });
    };

    fetchBudgetsFromEffect();
    return () => {
      toast.dismiss('no-date-toast');
    };
  }, [documentDate]);

  const { mutateAsync } = usePost(API.FETCH_BUDGET_AMT, () => null);

  const getBudget = async (chartOfAccountIds = []) => {
    if (!chartOfAccountIds.length) return [];

    const documentDate = formatDate(
      getValues(`moduleWiseTransactions.${currentIndex}.transDate`)
    );

    if (!documentDate) {
      toast.error(`Provide Voucher Date to get Budget`, {
        autoClose: true,
        toastId: 'no-date-toast',
        closeButton: true
      });
      return [];
    } else {
      toast.dismiss('no-date-toast');
    }

    try {
      const res = await mutateAsync({ documentDate, chartOfAccountIds });
      return res?.data?.data ?? [];
    } catch (err) {
      console.error('Failed to fetch budget', err);
      return [];
    }
  };

  const handleCOA_detail = async (selectedItem, field) => {
    const reconGLType = selectedItem?.reconGLFor;
    const formIndex = `${field?.name?.split('accNumber')[0]}`;
    const isOffsetAcc = field?.name?.includes('offset_');
    const coaId = selectedItem?.chartOfAccountId || null;

    if (!isOffsetAcc && !!coaId) {
      const budgets = await getBudget([coaId]);
      const matchedBudget = budgets.find(
        (item) => item?.chartOfAccountId === coaId
      );

      setValue(`${formIndex}budgetAmount`, matchedBudget?.amount ?? '0.00');
    } else setValue(`${formIndex}budgetAmount`, '0.00');

    setValue(field?.displayFieldNameKey, selectedItem?.accName || '');
    // shouldValidate: true matters here. This form has no explicit
    // mode/reValidateMode, so RHF defaults to mode: 'onSubmit' - meaning a
    // bare setValue (as every other line in this handler uses) does NOT
    // re-run validation for that field. `chartofAccountId`/
    // `offset_chartofAccountId` are exactly what the "Chart of Account is
    // required" yup rule keys off (see multiVoucherValidation.js), so
    // without this, selecting an account after a failed submit left the
    // error visible until the user submitted again - it looked live because
    // reValidateMode is 'onChange', but that only fires for changes RHF
    // itself sees as a change event, and setValue isn't one unless asked.
    setValue(`${formIndex}chartofAccountId`, coaId, { shouldValidate: true });

    // Every account-number change invalidates whatever S/C/E party was
    // previously picked - even when the new account is ALSO recon-linked,
    // it's a different reconGlId, so the old supplierId/customerId/
    // bankAccountId/employeeId no longer applies. Without this, the S/C/E
    // dropdown visually shows nothing selected (its options list changed)
    // while the stale party id stays in form state and gets submitted -
    // reconTypeHandler(id=undefined) nulls scbId + every party field + code.
    if (hasReconDropdown(reconGLType)) {
      setDropdownURL(reconGLType, coaId);
      setValue(`${formIndex}reconGlId`, coaId);
      setValue(`${formIndex}reconGLType`, reconGLType || null);
    } else {
      setDropdownURL();
      setValue(`${formIndex}reconGlId`, null);
      // reconGLType is what the S/C/E-required rule keys off, so leaving it set
      // after switching to a NON-recon account kept demanding an S/C/E account
      // that the (now empty, readOnly) control could no longer provide - an
      // error with no way to satisfy it.
      setValue(`${formIndex}reconGLType`, null);
    }
    setValue(`${formIndex}reconAccountName`, null);
    reconTypeHandler(`${formIndex}scbId`);

    // Both branches just rewrote scbId/reconGLType with bare setValues, which
    // re-run no validation. The S/C/E error lives on scbId while the field the
    // user actually changed is the account number, so nothing would otherwise
    // clear it.
    //
    // CLEAR-ONLY. Gating on isSubmitted meant `trigger()` - which validates
    // unconditionally - RAISED "S / C / E account is required" the instant a
    // recon account was picked, before the user could reach the party field;
    // isSubmitted is already true by then, since that is how the errors got on
    // screen. Re-validating only when an error is ALREADY on that path still
    // drops the stale error when switching to a non-recon account, but never
    // invents one. Submit raises it normally.
    revalidateShownAccountErrors(formIndex);
  };

  const handleCOAfromSearchModal = async (selectedItem, field) => {
    const reconGLType = selectedItem?.reconGLFor;
    const formIndex = `${field?.name?.split('accNumber')[0]}`;
    const isOffsetAcc = field?.name?.includes('offset_');
    const coaId = selectedItem?.id || null;

    if (!isOffsetAcc && !!coaId) {
      const budgets = await getBudget([coaId]);
      const matchedBudget = budgets.find(
        (item) => item?.chartOfAccountId === coaId
      );

      setValue(`${formIndex}budgetAmount`, matchedBudget?.amount ?? '0.00');
    } else setValue(`${formIndex}budgetAmount`, '0.00');

    setValue(`${formIndex}scbId`, null);
    setValue(`${formIndex}reconAccountName`, null);

    setValue(field?.name, selectedItem?.accountNo || '');
    setValue(field?.displayFieldNameKey, selectedItem?.accName || '');
    // shouldValidate: true matters here. This form has no explicit
    // mode/reValidateMode, so RHF defaults to mode: 'onSubmit' - meaning a
    // bare setValue (as every other line in this handler uses) does NOT
    // re-run validation for that field. `chartofAccountId`/
    // `offset_chartofAccountId` are exactly what the "Chart of Account is
    // required" yup rule keys off (see multiVoucherValidation.js), so
    // without this, selecting an account after a failed submit left the
    // error visible until the user submitted again - it looked live because
    // reValidateMode is 'onChange', but that only fires for changes RHF
    // itself sees as a change event, and setValue isn't one unless asked.
    setValue(`${formIndex}chartofAccountId`, coaId, { shouldValidate: true });

    // See the matching comment in handleCOA_detail - clear every S/C/E party
    // field on every account change, recon-linked or not.
    if (hasReconDropdown(reconGLType)) {
      setDropdownURL(reconGLType, coaId);
      setValue(`${formIndex}reconGlId`, coaId);
      setValue(`${formIndex}reconGLType`, reconGLType || null);
    } else {
      setDropdownURL();
      setValue(`${formIndex}reconGlId`, null);
      // See handleCOA_detail: a stale reconGLType keeps the S/C/E-required
      // rule alive against a control that can no longer offer anything.
      setValue(`${formIndex}reconGLType`, null);
    }
    reconTypeHandler(`${formIndex}scbId`);

    // Clear-only - see handleCOA_detail.
    revalidateShownAccountErrors(formIndex);
  };

  /**
   * `Name (Account Number)` in one option, since the popup no longer shows the
   * number and the name as two separate searchable fields.
   *
   * Pre-computed onto each option rather than passed as a formatter, because
   * AccReactSelectInputController takes a `labelKey` (a single field name) and
   * has no render hook - the same workaround AssetGroupCreate uses for its GL
   * dropdowns. Searching therefore matches on the combined string, so typing
   * either the name or the number finds the account.
   */
  const glOptions = useMemo(
    () =>
      (allGLs ?? []).map((gl) => ({
        ...gl,
        displayLabel: gl?.accountNo
          ? `${gl?.accName ?? ''} (${gl?.accountNo})`
          : (gl?.accName ?? '')
      })),
    [allGLs]
  );

  const accountSubFields = useMemo(
    () => [
      {
        // Label stays "Account Number" even though the option text carries the
        // name too - that is what operators look for.
        label: 'Account Number',
        name: 'accNumber',
        // Was 'autocomplete', but it only ever behaved as a picker: every
        // selection routes through handleCOA_detail and free text was never
        // accepted. searchableDropdown is what it actually is.
        type: 'searchableDropdown',
        placeholder: 'Select account',
        required: true,
        options: glOptions,
        // Stored value stays the account NUMBER, exactly as the autocomplete
        // stored it, so nothing downstream of this field changes.
        dataLabel: 'displayLabel',
        dataValue: 'accountNo',
        // Own row in the popup: the merged "Name (Number)" text is far wider
        // than a third of the grid.
        fullWidth: true,
        handler: handleCOA_detail,
        displayFieldNameKey: 'accName',
        displayOrder: 2,
        placeholderLabel: 'Account Name'
      },
      {
        label: 'Account Name',
        name: 'accName',
        type: 'text',
        placeholder: 'Auto-filled',
        disabled: true,
        required: true,
        // Kept in the field list but NOT rendered: it only repeated the name
        // already shown in Account Number's "Name (Account Number)" option
        // text. It cannot simply be removed, because OverlayInput reads
        // `displayFieldNameKey` off every subField to build the row's Account
        // Details summary - dropping this entry took the account NUMBER out of
        // that breadcrumb. `hidden` keeps it feeding the summary (and the
        // clear-all reset) while staying off screen.
        hidden: true,
        displayFieldNameKey: 'accNumber',
        displayOrder: 7,
        placeholderLabel: 'Account Number'
      },
      {
        // label: 'S / C / E',
        label: 'Sub Ledger',
        name: 'scbId',
        // asyncOptionsUrl: reconGLdropDownURL?.url,
        // Enabled for both recon and non-recon accounts. A recon-linked
        // account still gets its own dropdown (availableReconGLs); a
        // non-recon account has none of its own, so it offers the batch-wide
        // pool of S/C/E values picked on recon rows elsewhere (scePool) -
        // same item shape (id/name/code) either way, so no separate mapping
        // is needed between the two sources.
        options: reconGLdropDownURL?.url ? availableReconGLs : scePool,
        disabled: false,
        type: 'searchableDropdown',
        handler: searchableDropdownHandler,
        // Only required when tied to a real recon GL dropdown; optional for
        // non-recon accounts.
        required: !!reconGLdropDownURL?.url,
        fullWidth: true,
        displayFieldNameKey: 'reconAccountName',
        displayOrder: 1
      },
      ...dimensionFields
    ],
    [reconGLdropDownURL, glOptions, isSuccess, scePool]
  );

  // Only used by the "Other Info" OverlayInput, currently commented out below.
  // const descriptionFields = [
  //   {
  //     label: 'Reference Code',
  //     name: 'referenceCode',
  //     type: 'text',
  //     placeholder: 'Enter Reference',
  //     displayFieldNameKey: 'referenceCode',
  //     disabled: false,
  //     required: false
  //   },
  //   {
  //     label: 'P. O. Number',
  //     name: 'purchaseOrderNumber',
  //     type: 'text',
  //     placeholder: 'Enter number',
  //     displayFieldNameKey: 'purchaseOrderNumber',
  //     disabled: false,
  //     required: false
  //   },
  //   {
  //     label: 'Payment Mode',
  //     name: 'paymentMode',
  //     type: 'text',
  //     placeholder: 'Enter Mode',
  //     displayFieldNameKey: 'paymentMode',
  //     disabled: false,
  //     required: false
  //   }
  // ];

  // `+` renders on the last row only, so appending a row unmounts the very
  // button that was just activated - without deliberate focus management,
  // focus falls back to <body> and the keyboard flow dies. Both refs track the
  // *current* last row (they're only attached when `isLastRow`), so they
  // always point at the freshly appended row by the time the effect runs.
  const addRowBtnRef = useRef(null);
  const lastRowAccDetailsRef = useRef(null);
  const shouldFocusNewRow = useRef(false);
  // Which amount cell the freshly appended row should land on: 'dr' | 'cr' |
  // null (null = the voucher already balances, so there's nothing to suggest).
  const newRowFocusSide = useRef(null);

  const handleNewRow = () => {
    if (isSingleVoucherComplete) return;

    // A voucher must balance, so the useful next entry is always whatever
    // closes the current Dr/Cr gap. Pre-fill that amount on the new row and
    // send focus straight to it, rather than making the user work out the
    // remainder and retype it. remainingAmounts() already derives this:
    // a Dr-heavy voucher yields remainingCrAmount, a Cr-heavy one yields
    // remainingDrAmount, and a balanced one yields '0.00' for both.
    const { remainingDrAmount, remainingCrAmount } = remainingAmounts();
    const owedCr = parseFloat(remainingCrAmount) || 0;
    const owedDr = parseFloat(remainingDrAmount) || 0;

    let suggestedSide = null;
    const seededAmounts = { drAmount: null, crAmount: null };

    if (owedCr > 0) {
      suggestedSide = 'cr';
      seededAmounts.crAmount = remainingCrAmount;
    } else if (owedDr > 0) {
      suggestedSide = 'dr';
      seededAmounts.drAmount = remainingDrAmount;
    }

    newRowFocusSide.current = suggestedSide;
    shouldFocusNewRow.current = true;
    append({
      ...singleTransaction,
      ...seededAmounts,
      suggestedSide,
      // Bank voucher: the new row starts with Incl. Tax ticked.
      isIgnore: defaultRowIsIgnore(
        getValues(`${rowIndexKey}.voucherCategoryCode`)
      )
    });
  };

  useEffect(() => {
    if (!shouldFocusNewRow.current) return;
    shouldFocusNewRow.current = false;

    const side = newRowFocusSide.current;
    newRowFocusSide.current = null;

    // When a balancing amount was pre-filled, land on THAT cell with its text
    // selected, so simply typing overwrites the suggestion (the user may well
    // want a different split) while Tab accepts it as-is.
    if (side) {
      const lastIndex = transactionRow.length - 1;
      const seededCell = document.getElementById(
        `${accessor(lastIndex)}.${side}Amount`
      );
      if (seededCell && !seededCell.disabled) {
        seededCell.focus();
        seededCell.select?.();
        return;
      }
    }

    // Nothing to balance (or that cell is somehow unavailable): fall back to
    // the row's first data-entry cell, Account Details. Focusing it also opens
    // its details popup through OverlayInput's own onFocus.
    const accDetails = lastRowAccDetailsRef.current;
    if (accDetails && !accDetails.disabled) accDetails.focus();
    // Last resort so focus is never dropped to <body>.
    else addRowBtnRef.current?.focus();
  }, [transactionRow.length]);

  // Voucher-wide rule failures (balance, excluded balance, row exclusivity,
  // extra rows). They are reported under a sibling key rather than on the row
  // array, so that they no longer wipe the per-row errors underneath - see
  // VOUCHER_RULE_ERROR_KEY in multiVoucherValidation.js.
  const totalMisMatchError =
    errors?.moduleWiseTransactions?.[currentIndex]?.[VOUCHER_RULE_ERROR_KEY]
      ?.message;

  // The voucher-wide rules ('balanced-entry', 'balanced-excluded-entry',
  // 'single-row-side-exclusive', 'no-extra-rows-when-single-voucher') run over
  // every row at once, and any amount in any row can satisfy them - so unlike
  // the per-row rules there is no single field name for RHF to clear them at.
  // RHF's per-field revalidation only ever sets/unsets at the exact name it
  // revalidated, so nothing the user typed ever reached them and the message
  // survived every edit until the next submit: balancing the voucher left
  // "Total Debit and Credit amounts must be equal" sitting on screen.
  //
  // Re-validating the error's own path is what clears it. Never the details
  // array: a field-array name routes through updateFieldArrayRootError, which
  // moves the message to `.root` where totalMisMatchError can no longer see it.
  // This key is not a field-array, so it takes the plain set/unset branch and
  // can only ever touch this one message - every other error in the voucher,
  // and every other voucher, is left alone.
  //
  // An effect rather than a call inside the change handler, because
  // CommonInputFields fires onChangeCustom BEFORE committing the value to RHF
  // and yup snapshots values synchronously - validating from there reads the
  // pre-keystroke value and lands one character behind. The effect runs after
  // the commit.
  //
  // Gated on isSubmitted so it costs nothing during normal data entry: this
  // form is mode:'onSubmit', so before the first submit RHF itself validates
  // nothing on change either. After a submit it switches to revalidate-on-
  // change, and this keeps the voucher-wide message in step with the per-field
  // ones - it clears as soon as the voucher balances and comes back if the
  // user unbalances it again. Guarding on "the message is currently on screen"
  // instead would be cheaper, but then it could only ever clear, never
  // re-appear, which is out of step with every other error on the form.
  const voucherRows = watch(`${rowIndexKey}.moduleWiseTransactionDetails`);
  const arrayRuleInputs = useMemo(
    () =>
      (voucherRows ?? [])
        .map(
          (row) =>
            `${row?.drAmount ?? ''}|${row?.crAmount ?? ''}|${row?.isIgnore ? 1 : 0}`
        )
        .join(','),
    [voucherRows]
  );

  // Only react to a real change in what the voucher-wide rules READ. Without
  // this, isSubmitted flipping on a failed submit would fire this effect in
  // every voucher at once - 50 full resolver runs for a 50-voucher batch, all
  // of them redundant since the submit just produced fresh errors.
  const lastArrayRuleInputs = useRef(arrayRuleInputs);

  useEffect(() => {
    if (lastArrayRuleInputs.current === arrayRuleInputs) return;
    lastArrayRuleInputs.current = arrayRuleInputs;
    if (!isSubmitted) return;
    trigger(`${rowIndexKey}.${VOUCHER_RULE_ERROR_KEY}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrayRuleInputs, isSubmitted, rowIndexKey]);

  const { hasPermission: hasMultiVoucherExcludePermission } =
    useAccessPermission(AccountingComponentCode.TaxPermission);

  return (
    <div
      className={`custom-table-wrapper voucher-table-lock ${!canShow ? 'is-locked' : ''}`}>
      {/* Blurs the table until Voucher Date + Type are picked, leaving only
          the voucher Delete usable - see `.voucher-table-lock` in
          __common_styles_365.css. */}
      <div className="voucher-table-lock__overlay" aria-hidden="true" />
      <Table
        responsive={true}
        bordered={true}
        className="mb-0"
        data-testid="voucher-rows">
        <thead className="thead-primary">
          <tr>
            <th className="text-center">SL</th>
            <th className="text-center">Account Details</th>
            <th className="text-center">Descriptions</th>
            <th className="text-center">Dr. Amount</th>
            <th className="text-center">Cr. Amount</th>
            <th className="text-center">Account Details</th>
            <th className="text-center">Descriptions</th>
            <th className="text-center">Budget</th>
            <th className="text-center">Reference</th>
            {hasMultiVoucherExcludePermission && (
              <th className="text-center">Incl. Tax</th>
            )}
            <th className="text-center">Attachment</th>
            <th className="text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          {transactionRow.map((item, index) => {
            // const isFirstRow = index === 0;
            // const rowSpan = transactionRow.length;

            // Only the last row carries the `+` add-row button.
            const isLastRow = index === transactionRow.length - 1;

            // Row 1 is exempt only while it's the lone row; every row is
            // Dr-XOR-Cr otherwise - whichever side has no amount also has
            // its Account Details/Descriptions disabled.
            //
            // A side that `+ Row` merely SUGGESTED is the one exception: the
            // balancing amount is pre-filled for convenience, but the user is
            // still free to enter the opposite side instead, so the suggested
            // amount must not lock anything until they commit to it (see
            // handleDrCrInput). Without this the pre-fill would immediately
            // disable the other side and there'd be no way to override it.
            const rowExempt = index === 0 && transactionRow.length === 1;
            const suggestedSide = watch(`${accessor(index)}.suggestedSide`);
            const drDisabled =
              !rowExempt &&
              suggestedSide !== 'cr' &&
              parseFloat(watch(`${accessor(index)}.crAmount`)) > 0;
            const crDisabled =
              !rowExempt &&
              suggestedSide !== 'dr' &&
              parseFloat(watch(`${accessor(index)}.drAmount`)) > 0;

            return (
              <Fragment key={item?.id}>
                <tr data-testid="voucher-row" data-row-index={index}>
                  {/*------------- SL Number -------------*/}
                  <td className="p-1">{index + 1}</td>

                  {/*------------- Account Details -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '16rem'
                      }}>
                      <OverlayInput
                        testId="account-details"
                        rowHeight={3}
                        // Only the last row wires this up - it's the focus
                        // target after `+` appends a row (see the
                        // shouldFocusNewRow effect above).
                        inputRef={isLastRow ? lastRowAccDetailsRef : null}
                        control={control}
                        errors={errors}
                        // scbId carries the re-pathed `recon-field` error.
                        // OverlayInput renders errorMessages[0], so
                        // chartofAccountId stays first: with no account picked
                        // the S/C/E question is moot.
                        errorCheckingKeys={['chartofAccountId', 'scbId']}
                        getValues={getValues}
                        resetField={setValue}
                        watch={watch}
                        clearReset={true}
                        disabled={drDisabled}
                        label={`Voucher ${currentIndex + 1} > Acc info > Details > Row: ${index + 1}`}
                        rowIndex={index}
                        colIndex={1}
                        voucherIndex={currentIndex}
                        activeOverlay={activeOverlay}
                        setActiveOverlay={setActiveOverlay}
                        subFields={accountSubFields?.map((subField) => ({
                          ...subField,
                          displayFieldNameKey:
                            `${accessor(index)}.${subField?.displayFieldNameKey}` ||
                            '',
                          name: `${accessor(index)}.${subField?.name}`,
                          disabled: drDisabled || subField?.disabled,

                          // ...(subField?.type === 'autocomplete' && {
                          //   idField: `${accessor(index)}.${subField?.idField}`
                          // })

                          // accountSubFields is one shared array reused by every
                          // row, so its scbId.options (recon list vs scePool)
                          // reflects whichever row last touched the shared
                          // reconGLdropDownURL - not necessarily THIS row. Only
                          // trust availableReconGLs here when this row's own
                          // recon selection is the one that produced that URL;
                          // otherwise fall back to the pool.
                          // ...(subField?.label === 'S / C / E' && {
                          ...(subField?.label === 'Sub Ledger' && {
                            options:
                              !!reconGLdropDownURL?.url &&
                              buildReconDropdownUrl(
                                watch(`${accessor(index)}.reconGLType`),
                                watch(`${accessor(index)}.reconGlId`)
                              ) === reconGLdropDownURL?.url
                                ? availableReconGLs
                                : scePool
                          }),

                          ...(subField?.isDynamic && {
                            options: getOptions(
                              subField?.id,
                              watch(
                                `${accessor(index)}.dimension_${subField?.parentId}`
                              )
                            ),
                            handler: (data) => {
                              handleDimensionChange(subField, data);
                              searchableDropdownHandler(
                                data,
                                subField,
                                `${accessor(index)}.`
                              );
                            }
                          })
                        }))}
                        autoCompleteSearchModalHandler={
                          handleCOAfromSearchModal
                        }
                      />
                    </div>
                  </td>

                  {/*-------------  Descriptions -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '8rem'
                      }}>
                      <CommonInputFields
                        errors={errors}
                        type={'htmlTextarea'}
                        name={`${accessor(index)}.accountParticular`}
                        control={control}
                        noBottomMargin
                        rows={1}
                        placeholder="Descriptions"
                        disabled={drDisabled}
                      />
                    </div>
                  </td>

                  {/*------------- Dr. amount -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '10rem'
                      }}>
                      <CommonInputFields
                        noBottomMargin
                        errors={errors}
                        nestedData
                        type={'text'}
                        style={{ textAlign: 'right' }}
                        name={`${accessor(index)}.drAmount`}
                        // Stable id so the post-append effect can focus this
                        // exact cell when it pre-fills a balancing Dr amount.
                        id={`${accessor(index)}.drAmount`}
                        placeholder={'0.00'}
                        control={control}
                        groupSeparatedAmount
                        onChangeCustom={handleDrCrInput(index, 'dr')}
                        // RHF only sets/unsets errors at the exact name it just
                        // revalidated, so every rule this field drives but does
                        // NOT live on has to be listed here or its message goes
                        // stale. `dr-or-cr` sits on drAmount yet is satisfied by
                        // either side, and `chartofAccountId` becomes required
                        // the moment a Dr amount exists. RHF runs deps AFTER the
                        // value is committed, which is what makes this correct
                        // where an onChangeCustom trigger was not. `reference`
                        // too: typing an amount clears the other side's
                        // account, which can change the bank reference rule.
                        rules={{
                          deps: [
                            `${accessor(index)}.crAmount`,
                            `${accessor(index)}.chartofAccountId`,
                            `${accessor(index)}.reference`
                          ]
                        }}
                        disabled={drDisabled}
                      />
                    </div>
                  </td>

                  {/*------------- Cr. amount -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '10rem'
                      }}>
                      <CommonInputFields
                        noBottomMargin
                        errors={errors}
                        nestedData
                        type={'text'}
                        style={{ textAlign: 'right' }}
                        name={`${accessor(index)}.crAmount`}
                        // Stable id - see the Dr. amount cell above.
                        id={`${accessor(index)}.crAmount`}
                        placeholder={'0.00'}
                        control={control}
                        // Display only - see the Dr. amount cell above.
                        groupSeparatedAmount
                        onChangeCustom={handleDrCrInput(index, 'cr')}
                        // See the Dr. amount cell above - offset_chartofAccountId
                        // is this side's equivalent of chartofAccountId.
                        rules={{
                          deps: [
                            `${accessor(index)}.drAmount`,
                            `${accessor(index)}.offset_chartofAccountId`,
                            `${accessor(index)}.reference`
                          ]
                        }}
                        disabled={crDisabled}
                      />
                    </div>
                  </td>

                  {/*------------- Offset Account Details -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '16rem'
                      }}>
                      <OverlayInput
                        testId="offset-account-details"
                        rowHeight={3}
                        control={control}
                        errors={errors}
                        // See the Dr leg above.
                        errorCheckingKeys={[
                          'offset_chartofAccountId',
                          'offset_scbId'
                        ]}
                        clearReset={true}
                        getValues={getValues}
                        resetField={setValue}
                        watch={watch}
                        disabled={crDisabled}
                        label={`Voucher ${currentIndex + 1} > Acc info > Details > Row: ${index + 1}`}
                        rowIndex={index}
                        colIndex={2}
                        voucherIndex={currentIndex}
                        activeOverlay={activeOverlay}
                        setActiveOverlay={setActiveOverlay}
                        subFields={accountSubFields?.map((subField) => ({
                          ...subField,
                          displayFieldNameKey:
                            `${accessor(index)}.offset_${subField?.displayFieldNameKey}` ||
                            '',
                          name: `${accessor(index)}.offset_${subField?.name}`,
                          disabled: crDisabled || subField?.disabled,
                          // ...(subField?.type === 'autocomplete' && {
                          //   idField: `${accessor(index)}.offset_${subField?.idField}`
                          // })

                          // Same reasoning as the Dr/main leg above: only trust
                          // availableReconGLs when THIS row's own offset recon
                          // selection is the one currently behind the shared
                          // reconGLdropDownURL; otherwise fall back to the pool.
                          // ...(subField?.label === 'S / C / E' && {
                          ...(subField?.label === 'Sub Ledger' && {
                            options:
                              !!reconGLdropDownURL?.url &&
                              buildReconDropdownUrl(
                                watch(`${accessor(index)}.offset_reconGLType`),
                                watch(`${accessor(index)}.offset_reconGlId`)
                              ) === reconGLdropDownURL?.url
                                ? availableReconGLs
                                : scePool
                          }),

                          ...(subField?.isDynamic && {
                            options: getOptions(
                              subField?.id,
                              watch(
                                `${accessor(index)}.offset_dimension_${subField?.parentId}`
                              )
                            ),
                            handler: (data) => {
                              handleDimensionChange(subField, data);
                              searchableDropdownHandler(
                                data,
                                subField,
                                `${accessor(index)}.offset_`
                              );
                            }
                          })
                        }))}
                        autoCompleteSearchModalHandler={
                          handleCOAfromSearchModal
                        }
                      />
                    </div>
                  </td>

                  {/*------------- Offset Descriptions -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '8rem'
                      }}>
                      <CommonInputFields
                        errors={errors}
                        type={'htmlTextarea'}
                        name={`${accessor(index)}.offset_accountParticular`}
                        control={control}
                        noBottomMargin
                        rows={1}
                        placeholder="Descriptions"
                        disabled={crDisabled}
                      />
                    </div>
                  </td>

                  {/*-------------  Budget -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '10rem'
                      }}>
                      <CommonInputFields
                        errors={errors}
                        type={'text'}
                        style={{ textAlign: 'right' }}
                        name={`${accessor(index)}.budgetAmount`}
                        control={control}
                        noBottomMargin
                        placeholder="Auto-fill"
                        disabled
                      />
                    </div>
                  </td>

                  {/*-------------  Reference -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '7rem'
                      }}>
                      {/* nestedData: the name is a path, and the bank
                          reference rules land on it (bankReference.js). */}
                      <CommonInputFields
                        errors={errors}
                        nestedData
                        type={'htmlTextarea'}
                        name={`${accessor(index)}.reference`}
                        control={control}
                        noBottomMargin
                        rows={1}
                        placeholder="Reference"
                      />
                    </div>
                  </td>

                  {/*------------- tax checkbox -------------*/}
                  {hasMultiVoucherExcludePermission && (
                    <td>
                      <div
                        className="text-center mt-2"
                        // style={{
                        //   minWidth: '2rem'
                        // }}
                      >
                        {/* "Incl. Tax": checked <=> isIgnore false. The
                            field keeps the backend's meaning; only the box
                            is inverted. */}
                        <CommonInputFields
                          errors={errors}
                          type={'checkbox'}
                          name={`${accessor(index)}.isIgnore`}
                          control={control}
                          inverted
                          noBottomMargin
                        />
                      </div>
                    </td>
                  )}

                  {/*------------- Attachment -------------*/}
                  <td className="p-1">
                    <div className="text-center">
                      <CommonTooltip text={'Add'}>
                        <Button
                          type="button"
                          className="p-0 position-relative"
                          variant="none"
                          data-testid="voucher-row-attachment"
                          onClick={() => setAttachmentModalRow(index)}>
                          <MdAttachFile
                            style={{
                              width: '1.75rem',
                              height: '1.75rem',
                              color: 'var(--primary)'
                            }}
                          />
                          {watch(`${accessor(index)}.attachment`)?.length >
                            0 && (
                            <span
                              className="badge bg-danger"
                              data-testid="voucher-row-attachment-count"
                              style={{
                                position: 'absolute',
                                top: 0,
                                right: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '1.1rem',
                                height: '1.1rem',
                                minWidth: '1.1rem',
                                padding: 0,
                                borderRadius: '50%',
                                fontSize: '0.6rem',
                                lineHeight: 1
                              }}>
                              {watch(`${accessor(index)}.attachment`)?.length}
                            </span>
                          )}
                        </Button>
                      </CommonTooltip>
                    </div>
                  </td>

                  {/*------------- Action Buttons (remove row / add row) -------------*/}
                  {/* `-` is on every row (disabled while only one row is left);
                      `+` renders on the LAST row only and travels down/up as
                      rows are added and removed, so it always sits on the last
                      body row.

                      Both are real <button>s (react-bootstrap Button renders
                      one), so Enter and Space activate them natively - do NOT
                      add an onKeyDown Enter handler here, it would fire
                      alongside the browser's own click activation and append
                      two rows per keypress.

                      Native `title` instead of CommonTooltip on purpose:
                      CommonTooltip wraps its child in a block-level
                      `position-relative` div (so two of them stack vertically
                      instead of sitting side by side) and its absolutely
                      positioned label still occupies layout width at opacity 0,
                      which in this last column of a responsive table produces a
                      phantom horizontal scrollbar. */}
                  <td className="p-1">
                    <div
                      className="d-flex justify-content-center align-items-center gap-1"
                      style={{
                        minWidth: '4.5rem'
                      }}>
                      {/* aria-disabled instead of the `disabled` attribute:
                          a genuinely disabled button drops out of tab order,
                          but this one must stay reachable and show its focus
                          ring even when inert (only the click is suppressed),
                          so keyboard users can still discover it on the last
                          remaining row. */}
                      <Button
                        type="button"
                        className="p-0 voucher-focusable"
                        variant="none"
                        title={
                          canRemoveRow
                            ? 'Delete row'
                            : 'A voucher must keep at least one row'
                        }
                        aria-label={`Delete row ${index + 1}`}
                        aria-disabled={!canRemoveRow}
                        data-testid="voucher-row-remove"
                        style={{
                          cursor: canRemoveRow ? 'pointer' : 'not-allowed'
                        }}
                        onClick={() => canRemoveRow && remove(index)}>
                        <MdRemoveCircle
                          style={{
                            width: '2rem',
                            height: '2rem',
                            color: canRemoveRow ? 'red' : 'gray'
                          }}
                        />
                      </Button>

                      {isLastRow ? (
                        // Also aria-disabled rather than `disabled`, so the tab
                        // sequence through a row stays identical regardless of
                        // state - a truly disabled button would silently drop
                        // out of tab order and shift where Tab lands.
                        // handleNewRow re-checks the same guard, so activating
                        // it while inert is a no-op.
                        <Button
                          ref={addRowBtnRef}
                          type="button"
                          className="p-0 voucher-focusable"
                          variant="none"
                          title={
                            isSingleVoucherComplete
                              ? 'Row 1 already has both Dr and Cr'
                              : 'Add row'
                          }
                          aria-label="Add row"
                          data-testid="voucher-row-add"
                          aria-disabled={isSingleVoucherComplete}
                          style={{
                            cursor: isSingleVoucherComplete
                              ? 'not-allowed'
                              : 'pointer'
                          }}
                          onClick={handleNewRow}>
                          <MdAddCircle
                            style={{
                              width: '2rem',
                              height: '2rem',
                              color: isSingleVoucherComplete ? 'gray' : 'green'
                            }}
                          />
                        </Button>
                      ) : (
                        // Reserves the `+` slot so `-` stays horizontally
                        // aligned across every row. A plain span is never
                        // focusable, so it can't become a tab-order dead stop.
                        <span
                          aria-hidden="true"
                          style={{ width: '2rem', display: 'inline-block' }}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              </Fragment>
            );
          })}

          <tr>
            <td colSpan={2} className="p-1" />

            {/*------------- total amount -------------*/}
            <td className="p-1">
              <div className="text-end fs-5 fw-bold">Total Amount:</div>
            </td>

            <td className="p-1">
              <CommonInputFields
                // errors={errors}
                type={'text'}
                style={{ textAlign: 'right' }}
                name={`${rowIndexKey}.totalDrAmount`}
                control={control}
                disabled={true}
                value={amountFormatter(totalDrCrAmount()?.totalDrAmount)}
                noBottomMargin
                // nestedData={true}
              />
            </td>

            <td className="p-1">
              <CommonInputFields
                // errors={errors}
                type={'text'}
                style={{ textAlign: 'right' }}
                name={`${rowIndexKey}.totalCrAmount`}
                control={control}
                disabled={true}
                value={amountFormatter(totalDrCrAmount()?.totalCrAmount)}
                noBottomMargin
                // nestedData={true}
              />
            </td>

            {/* Particular moved to the top voucher-header fields (VoucherAccordionItem.jsx, between Voucher Type and Rate Type) */}

            {/*------------- other Info -------------*/}
            {/* <td
              // rowSpan={hasMultiVoucherExcludePermission ? 3 : 2}
              colSpan={hasMultiVoucherExcludePermission ? 2 : 1}
              className="p-1">
              <label className="fs-5 fw-bold" htmlFor={rowIndexKey}>
                Other Info
              </label>
              <OverlayInput
                rowHeight={hasMultiVoucherExcludePermission ? 3 : 2}
                control={control}
                errors={errors}
                getValues={getValues}
                resetField={setValue}
                label={`Voucher ${currentIndex + 1} > General info > Description :`}
                rowIndex={1}
                colIndex={3}
                voucherIndex={currentIndex}
                activeOverlay={activeOverlay}
                setActiveOverlay={setActiveOverlay}
                subFields={descriptionFields?.map((descField) => ({
                  ...descField,
                  displayFieldNameKey: `${rowIndexKey}.${descField?.displayFieldNameKey}`,
                  name: `${rowIndexKey}.${descField?.name}`
                }))}
              />
            </td> */}
            {/* Filler spanning offset Account Details -> Attachment. The
                `+ Row` button that used to sit here (in the Reference column)
                now lives per-row in the Action column of the last body row.
                This colSpan must stay in lockstep with the header count:
                3 (offset Acc. Details, offset Descriptions, Budget)
                + 1 Reference + (1 Ex. Tax) + 1 Attachment. */}
            <td
              className="p-1"
              colSpan={hasMultiVoucherExcludePermission ? 6 : 5}
            />

            {/*------------- Voucher Delete (Action column) -------------*/}
            <td className="p-1" rowSpan={3} style={{ maxWidth: '3.5rem' }}>
              <div className="text-center">
                {/* The one control that stays usable while the table is
                    locked, so a voucher added by mistake can be removed
                    without picking a date and type first. */}
                <MdDelete
                  title="Delete"
                  className="voucher-table-lock__escape"
                  data-testid="voucher-delete"
                  onClick={canDeleteVoucher ? onDeleteVoucher : undefined}
                  style={{
                    width: '2rem',
                    height: '2rem',
                    cursor: canDeleteVoucher ? 'pointer' : 'not-allowed',
                    color: canDeleteVoucher ? 'red' : 'gray'
                  }}
                />
              </div>
            </td>
          </tr>

          {/*------------- remaining amount -------------*/}
          {/* <tr>
            <td className="p-1">
              <div className="text-end fs-5 fw-bold">Remaining Amt:</div>
            </td>

            <td className="p-1">
              <CommonInputFields
                errors={errors}
                type={'number'}
                name={`${rowIndexKey}.remainingDrAmount`}
                control={control}
                disabled={true}
                value={remainingAmounts()?.remainingDrAmount}
                noBottomMargin
              />
            </td>

            <td className="p-1">
              <CommonInputFields
                errors={errors}
                type={'number'}
                name={`${rowIndexKey}.remainingCrAmount`}
                control={control}
                disabled={true}
                value={remainingAmounts()?.remainingCrAmount}
                noBottomMargin
              />
            </td>
          </tr> */}

          {/*------------- excluded remaining amount -------------*/}
          {/* {hasMultiVoucherExcludePermission && (
            <tr>
              <td className="p-1">
                <div className="text-end fs-5 fw-bold">Ex. Remaining Amt:</div>
              </td>

              <td className="p-1">
                <CommonInputFields
                  errors={errors}
                  type={'number'}
                  name={`${rowIndexKey}.exRemainingDrAmount`}
                  control={control}
                  disabled={true}
                  value={exRemainingAmounts()?.remainingDrAmount}
                  noBottomMargin
                />
              </td>

              <td className="p-1">
                <CommonInputFields
                  errors={errors}
                  type={'number'}
                  name={`${rowIndexKey}.exRemainingCrAmount`}
                  control={control}
                  disabled={true}
                  value={exRemainingAmounts()?.remainingCrAmount}
                  noBottomMargin
                />
              </td>
            </tr>
          )} */}

          {/*------------- amount in words -------------*/}
          {/* The Delete cell above spans this row (rowSpan 3), so no Action
              cell here. colSpans: 2 + 1 + (8|7) + Delete = header count. */}
          <tr>
            <td colSpan={2} className="p-1" />
            <td className="p-1">
              <div className="text-end fs-5 fw-bold">Amount In Words:</div>
            </td>
            <td
              colSpan={hasMultiVoucherExcludePermission ? 8 : 7}
              className="p-1"
              data-testid="voucher-amount-in-words">
              <div style={{ overflow: 'hidden' }}>
                <CommonInputFields
                  type={'htmlTextarea'}
                  name={`${rowIndexKey}.amountInWords`}
                  control={control}
                  disabled={true}
                  placeholder={'Amount in Words'}
                  value={amountInWords()}
                  noBottomMargin
                />
              </div>
            </td>
          </tr>

          {/*------------- amount mis-match error row -------------*/}
          {totalMisMatchError && (
            <tr>
              <td colSpan={3}></td>
              <td colSpan={3} className="text-center">
                <small
                  className="text-danger form-text"
                  data-testid="voucher-balance-error">
                  {totalMisMatchError}
                </small>
              </td>
              <td colSpan={hasMultiVoucherExcludePermission ? 6 : 5}></td>
            </tr>
          )}
        </tbody>
      </Table>

      <BankReferenceNote
        control={control}
        name={`${rowIndexKey}.moduleWiseTransactionDetails`}
        countBankLedgers={countBatchBankLedgers}
        trigger={trigger}
      />

      {attachmentModalRow !== null && (
        <RowAttachmentModal
          show
          onClose={() => setAttachmentModalRow(null)}
          control={control}
          name={`${accessor(attachmentModalRow)}.attachment`}
          voucherRowsFieldName={`${rowIndexKey}.moduleWiseTransactionDetails`}
          label={`Row ${attachmentModalRow + 1} Attachments`}
          newAttachmentIsIgnore={defaultRowIsIgnore(
            getValues(`${rowIndexKey}.voucherCategoryCode`)
          )}
        />
      )}
    </div>
  );
}

export default Voucher365;
