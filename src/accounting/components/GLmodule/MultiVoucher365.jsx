// --- third-party packages ---
import React, { useEffect, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { MdAddCircle } from 'react-icons/md';
import Swal from 'sweetalert2';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import copyToClipboard from '@accounting/utilities/AccCopyToClipBoard';
import { notifyError } from '@accounting/utils/customToast';
import { blockImplicitSubmit } from '@accounting/utils/focusUtils';
import formatDate from '@accounting/utils/formatDate';
import {
  isIdempotencyKeyRetired,
  useIdempotencyKey
} from '@accounting/utils/idempotencyKey';
import amountFormatter, {
  checkForConfirmation,
  escapeHtml,
  toPositiveIntOrNull
} from '@accounting/utils/other-text';
import useUploadProgressSwal from '@accounting/utils/useUploadProgressSwal';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import AccPageTitle from '../common/AccPageTitle';
import CommonInputFields from '../common/CommonInputFields';
import CommonTooltip from '../common/CommonTooltip';
import InputLoaderSkeleton from '../common/InputLoaderSkeleton';
// import useDimensionOptions from '../DynamicDimensions/useDimensionOptions';
import useCompanyDimensions from '../DynamicDimensions/useCompanyDimensions';
import {
  copyReferenceForSubmit,
  countBatchBankLedgers
} from './Helpers365/bankReference';
import {
  MAX_VOUCHERS_PER_BATCH,
  MAX_VOUCHER_ATTACHMENT_SIZE_MB,
  MAX_BATCH_ATTACHMENT_SIZE_MB,
  mbToBytes,
  sumRowsAttachmentBytes
} from './Helpers365/batchVoucherConfig';
import {
  buildAttachmentFileKey,
  buildMultiFormInitialValue,
  buildNewVoucher,
  isBankVoucherCode,
  mapTransactionsForApi
} from './Helpers365/initialConfiguration';
import { multiVoucherValidation } from './Helpers365/multiVoucherValidation';
import {
  buildRatePayload,
  resolveRateTypeCode
} from './Helpers365/rateInformation';
import VoucherAccordionItem from './Helpers365/VoucherAccordionItem';
import { VOUCHER_DATE_CONTEXT_KEY } from './Helpers365/voucherDateAllowed';
import { hasChequeData } from './Journals/config/voucherSections';
import './Helpers365/__common_styles_365.css';

// Flat list of { fileKey, file } across every row of every voucher - one
// fileKey per NEW attachment (buildAttachmentFileKey), matching
// mapTransactionsForApi's own per-file keys exactly (same filter, same
// order) so the multipart FormData lines up with the JSON payload. Existing
// (already-uploaded) attachments have no `.file` and are skipped.
const collectRowFiles = (moduleWiseTransactions = []) =>
  moduleWiseTransactions.flatMap((voucher, voucherIndex) =>
    (voucher?.moduleWiseTransactionDetails ?? []).flatMap((row, rowIndex) =>
      (row?.attachment ?? [])
        .filter((att) => !att?.isExisting)
        .map((att, fileIndex) => ({
          fileKey: buildAttachmentFileKey(voucherIndex, rowIndex, fileIndex),
          file: att?.file
        }))
    )
  );

const voucherAttachmentBytes = (voucher) =>
  sumRowsAttachmentBytes(voucher?.moduleWiseTransactionDetails);

// react-select's dropdown menu is portalled to document.body
// (menuPortalTarget, see CommonInputFields.jsx's AccReactSelectInputController)
// to escape .multi-voucher-container's own overflow clipping - which also
// means it falls outside that container's DOM subtree, so the container's
// own `.multi-voucher-container *` font-size rule can't reach it. Toggling
// this class on <body> while the page is mounted lets --voucher-table-font-size
// (declared on body.multi-voucher-page-active in __common_styles_365.css)
// inherit down to the portal too, since document.body is a real ancestor of
// both the container and the portal even though the portal isn't nested
// inside the container in the DOM.
const BODY_CLASS = 'multi-voucher-page-active';

/**
 * Stops Enter from implicitly submitting the batch form.
 *
 * A single Enter anywhere in a text/number cell (Dr. Amount, Cr. Amount,
 * Reference, ...) would otherwise fire the form's own submit and post EVERY
 * voucher in the batch - far too destructive for a stray keystroke, and
 * especially wrong now that Enter is a normal part of keyboard entry in this
 * table (it commits the Account Details popup and activates the +/- buttons).
 *
 * Deliberately left alone:
 *  - TEXTAREA: Enter is a newline there (Descriptions, Narration).
 *  - BUTTON: Enter on a real button - including the actual Submit button - must
 *    still activate it, so submitting is always an explicit action.
 * Anything that owns Enter for its own purposes (react-select, the details
 * popup, AutoComplete's option list) already calls stopPropagation, so the
 * event never reaches this handler in the first place.
 */
const MultiVoucher365 = () => {
  const activeBranch = getActiveBranch();
  const { companyInfo } = useUserContext();

  useEffect(() => {
    document.body.classList.add(BODY_CLASS);
    return () => document.body.classList.remove(BODY_CLASS);
  }, []);

  const [activeOverlay, setActiveOverlay] = useState(null);
  const { dimensionFields, flatDimensionIds, dimensionLoading } =
    useCompanyDimensions();

  // Batch-wide pool of S/C/E values picked on any recon-GL row, so a
  // non-recon-GL row (which has no recon dropdown of its own) can still offer
  // them as options. Accumulate-only: never pruned when a row's own selection
  // changes/clears. Deduped by `id`; items are pushed in verbatim (same shape
  // as an availableReconGLs entry - id/name/code) so no separate mapping is
  // needed between the two option sources.
  const [scePool, setScePool] = useState([]);
  const addToScePool = (item) => {
    if (!item?.id) return;
    setScePool((prev) =>
      prev.some((existing) => existing?.id === item.id) ? prev : [...prev, item]
    );
  };

  // Same query key as each VoucherAccordionItem's own call, so this is served
  // from the React Query cache - one request no matter how many vouchers. Read
  // here because the yup resolver lives at this level: the per-voucher
  // transDate rule needs the period's weekends/holidays as form context.
  const { data: yearInfo } = useGET(API.FinancialDateTransaction);

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    setError,
    formState: { errors },
    trigger
    // resetField,
  } = useForm({
    resolver: yupResolver(multiVoucherValidation),
    context: { [VOUCHER_DATE_CONTEXT_KEY]: yearInfo?.data },
    // Called once on mount (useForm only reads defaultValues initially), so
    // this is the page-load date - Clear/append re-seed their own fresh one.
    defaultValues: buildMultiFormInitialValue()
  });

  // console.log(errors);

  // Fallback rates only. Each voucher's real rates live in its own `rates`
  // object, auto-filled by useVoucherRateFields.js from a GetConversionRate
  // call keyed on that voucher's own transDate - these batch-date rows are
  // just what buildRatePayload falls back to for a currency whose field came
  // up empty. batchDate is disabled in the UI and always seeded to today, but
  // it's watched rather than read once so the query re-keys if that changes.
  const batchDate = formatDate(watch('batchDate'));

  // Raw value stays in the form; only its rendering is group-separated.
  const batchGrandTotal = watch('batchGrandTotal');

  const { data: { data: batchConversionRates = [] } = {} } = useGET(
    `${API.GetConversionRate}?ConversionDate=${batchDate}&CurrencyId=${activeBranch?.currencyId}`,
    null,
    !!batchDate && !!activeBranch?.currencyId
  );

  // Each voucher stores only its rateType ID, so the submit builder needs the
  // option list to translate that back into a Bank/IATA column. Same query key
  // the per-voucher hook uses, so React Query serves it from cache.
  const { data: { data: rateTypeOptions = [] } = {} } = useGET(
    API.GetDropdownForRateTypes
  );

  const {
    fields: voucherForms,
    append: appendVoucher,
    remove: removeVoucher
  } = useFieldArray({
    control,
    name: 'moduleWiseTransactions'
  });

  //on key up error checking
  // useEffect(() => {
  //   if (!errors?.moduleWiseTransactions) return;

  //   const erroredIndexes = Object.keys(errors?.moduleWiseTransactions)
  //     .filter((k) => errors?.moduleWiseTransactions[k])
  //     .map((k) => k?.toString());

  //   setOpenKeys((prev) => Array.from(new Set([...prev, ...erroredIndexes])));
  // }, [errors.moduleWiseTransactions]);

  // Attachments now travel WITH the initial submission (multipart) instead
  // of a follow-up upload call keyed off the backend's response - see
  // submitJournal for how the FormData/fileKey pairing is built. A batch can
  // carry up to MAX_BATCH_ATTACHMENT_SIZE_MB of files, so this upload can
  // genuinely take a while - track real progress instead of a bare spinner.
  const [uploadProgress, setUploadProgress] = useState(0);

  // One key per batch: made when the page opens, re-sent on every retry of
  // the same batch (a failed submit never renews it), renewed by
  // cleanEverything() after a successful save or a Clear.
  const { getIdempotencyKey, renewIdempotencyKey } = useIdempotencyKey();

  const { mutate: journalSubmitMutation, isLoading: journalSubmitLoading } =
    usePost(
      API.PostMultipleVouchers,
      (msg, res) => {
        const batchNo = res?.[0]?.batchCode ?? '- N/A -';
        setTimeout(() => {
          Swal.fire({
            title: msg,
            html: `<p>Batch No: ${escapeHtml(batchNo)} <i id="swal-copy-btn" class="fa-solid fa-copy" style="cursor:pointer" title="Copy"></i></p>`,
            icon: 'success',
            didOpen: () => {
              document
                .getElementById('swal-copy-btn')
                ?.addEventListener('click', () => {
                  copyToClipboard(String(batchNo));
                });
            }
          });
        }, 100);

        cleanEverything();
      },
      (err) => {
        if (isIdempotencyKeyRetired(err)) renewIdempotencyKey();
        errorMessageHandler(err);
      },
      true,
      (progressEvent) => {
        const percent = progressEvent.total
          ? Math.round((progressEvent.loaded / progressEvent.total) * 100)
          : 0;
        setUploadProgress(percent);
      }
    );

  useUploadProgressSwal(journalSubmitLoading, uploadProgress);

  const submitJournal = async (data) => {
    const vouchers = data?.moduleWiseTransactions ?? [];

    if (vouchers.length > MAX_VOUCHERS_PER_BATCH) {
      notifyError(
        `You can submit a maximum of ${MAX_VOUCHERS_PER_BATCH} vouchers at a time.`
      );
      return;
    }

    let batchAttachmentBytes = 0;
    for (let i = 0; i < vouchers.length; i++) {
      const voucherBytes = voucherAttachmentBytes(vouchers[i]);
      batchAttachmentBytes += voucherBytes;

      if (voucherBytes > mbToBytes(MAX_VOUCHER_ATTACHMENT_SIZE_MB)) {
        notifyError(
          `Voucher ${i + 1}'s attachments exceed the ${MAX_VOUCHER_ATTACHMENT_SIZE_MB}MB limit.`
        );
        return;
      }
    }

    if (batchAttachmentBytes > mbToBytes(MAX_BATCH_ATTACHMENT_SIZE_MB)) {
      notifyError(
        `Total batch attachments exceed the ${MAX_BATCH_ATTACHMENT_SIZE_MB}MB limit.`
      );
      return;
    }

    const confirmation = await checkForConfirmation({
      msg: 'Do you really want to submit all entries?',
      isWarning: false
    });

    if (confirmation) {
      // The reference copy (bankReference.js), per voucher: with exactly one
      // bank account in a voucher, its reference fills that voucher's other
      // rows whose Reference is empty; with no bank account, a single
      // reference text does the same. Last step before the payload, as in
      // single voucher; written to the form too so the screen matches what
      // was sent. Each voucher's BankReferenceNote told the user beforehand.
      const vouchersToSend = (data?.moduleWiseTransactions ?? []).map(
        (item, voucherIndex) => {
          const rows = item?.moduleWiseTransactionDetails ?? [];
          const copiedRows = copyReferenceForSubmit(
            rows,
            countBatchBankLedgers,
            (rowIndex, reference) =>
              setValue(
                `moduleWiseTransactions.${voucherIndex}.moduleWiseTransactionDetails.${rowIndex}.reference`,
                reference,
                { shouldDirty: true }
              )
          );
          return copiedRows === rows
            ? item
            : { ...item, moduleWiseTransactionDetails: copiedRows };
        }
      );

      const formattedPayload = {
        ...data,
        // Required by VoucherEntry/Save - see useIdempotencyKey above.
        idempotencyKey: getIdempotencyKey(),
        batchDate: formatDate(data?.batchDate),
        // usdToBranchCurrencyRate: resolveBranchCurrencyRate(
        //   batchConversionRates,
        //   activeBranch
        // ),
        // // [{ currencyId: '8b6c9b8d-...', code: 'BDT', rate: 1.0 }, ...]
        // exchangeRateInfo: buildExchangeRateInfo(
        //   companyInfo?.reportingCurrencies
        // ),

        moduleWiseTransactions: vouchersToSend.map(
          (item = {}, voucherIndex) => {
            // The cheque section renders (and is required) for Bank-payment
            // vouchers - mirrors the single-voucher isBankPath gate in
            // useVoucherSubmit.js.
            //
            // The `&& !!item?.includeChequeInfo` half of this condition was
            // replaced when the "Include Cheque Information" checkbox went
            // away: the signal is now the DATA - a bank voucher with no cheque
            // fields filled simply has no cheque, so bankCheque is omitted
            // rather than sent as an object full of nulls. Whatever counts as
            // "filled" here is the same list the all-or-nothing validation uses
            // (chequeAllOrNone.js), so the two can't disagree about whether a
            // voucher has cheque info.
            const includesChequeInfo =
              isBankVoucherCode(item?.voucherCategoryCode) &&
              hasChequeData(item);

            const totalCrAmount = (
              item?.moduleWiseTransactionDetails ?? []
            ).reduce((sum, row) => sum + (parseFloat(row?.crAmount) || 0), 0);

            return {
              transDate: formatDate(item?.transDate),
              // Voucher-level isIgnore is UI-only (the "Select All" convenience
              // checkbox in VoucherAccordionItem.jsx) - the backend now derives
              // tax exclusion purely from each row's own isIgnore below via
              // mapTransactionsForApi, so it's deliberately not sent here.

              genParticular: item?.genParticular || '',
              purchaseOrderNumber: item?.purchaseOrderNumber || '',
              voucherCategoryId: item?.voucherCategoryId || null,
              requisitionNo: null,
              voucherCode: item?.voucherCode || '', //auto-generated
              referenceCode: item?.referenceCode || '',
              paymentMode: item?.paymentMode || '',
              voucherId: voucherIndex + 1, // used to track attachment-voucher relation from frontend

              // Coerced to a number for the same reason single voucher does
              // it (useVoucherSubmit.js) - batch is create-only so its value
              // comes straight off the dropdown, but the two payloads must not
              // differ in type for the same key.
              rateType: toPositiveIntOrNull(item?.rateType),
              isRateModified: !!item?.isRateModified,

              // usdToBranchCurrencyRate + exchangeRateInfo, both from this
              // voucher's own `rates` object (auto-filled by
              // useVoucherRateFields.js from the Bank or IATA column per its
              // Rate Type).
              //
              // The legacy usdToTargetRate/usdToBDTRate pair used to come out
              // of here too - now obsolete, commented (not deleted) inside
              // buildRatePayload/buildLegacyRates in rateInformation.js.
              //
              // Batch voucher is create-only, so there's never a saved
              // rateInformation to carry forward - the edit branch of
              // buildRatePayload only ever fires for single voucher.
              ...buildRatePayload({
                conversionRates: batchConversionRates,
                activeBranch,
                reportingCurrencies: companyInfo?.reportingCurrencies,
                rateValues: item?.rates,
                rateTypeCode: resolveRateTypeCode(
                  rateTypeOptions,
                  item?.rateType
                )
              }),

              moduleWiseTransactionDetails: mapTransactionsForApi(
                item?.moduleWiseTransactionDetails,
                voucherIndex,
                flatDimensionIds
              ),

              // Omitted entirely (not sent as null) when not applicable -
              // matches useVoucherSubmit.js's single-voucher convention.
              ...(includesChequeInfo && {
                bankCheque: {
                  bankId: item?.bankId || null,
                  bankBranchId: item?.bankBranchId || null,
                  bankAccountNo: item?.bankAccountNo || null,
                  party: item?.party || null,
                  chequeNo: item?.chequeNo || null,
                  chequeType: parseInt(item?.chequeType) || null,
                  passDate: formatDate(item?.passDate),
                  expireDate: formatDate(item?.expireDate),
                  chequeAmount: parseFloat(totalCrAmount.toFixed(2))
                }
              })
            };
          }
        )
      };

      // VoucherEntry/Save (was ModuleWiseTransactionMultipleAdd) takes the
      // whole submission as multipart: the JSON payload under `payload`,
      // plus each row's actual files appended under that same row's fileKey
      // (see mapTransactionsForApi - `voucher-<n>-row-<m>`, 1-based). No more
      // follow-up upload call keyed off the backend's response.
      const form = new FormData();
      form.append('payload', JSON.stringify(formattedPayload));
      collectRowFiles(data?.moduleWiseTransactions).forEach(
        ({ fileKey, file }) => form.append(fileKey, file)
      );

      // console.log('formattedPayload', formattedPayload);
      // for (const [key, value] of form.entries()) {
      //   console.log(key, value);
      // }

      setUploadProgress(0);
      journalSubmitMutation(form);
    }
  };

  const deleteVoucher = async (id = null) => {
    if (id >= 0) {
      const confirmation = await checkForConfirmation({
        // Same numbering as the accordion heading (VoucherAccordionItem's
        // `Voucher # {voucherIndex + 1}`), so the dialog names the voucher
        // the user is looking at.
        msg: `Do you really want to remove Voucher # ${id + 1} ?`,
        isWarning: true
      });

      if (confirmation) removeVoucher(id);
    }
  };

  const cleanEverything = () => {
    setVoucherBadges([]);
    setActiveOverlay(null);
    // scePool is batch-wide UI state, not form state - reset() below has no
    // effect on it. Left alone, values picked in this batch would still be
    // offered as S/C/E options in the next one.
    setScePool([]);
    // The next batch is a new save, so it gets its own idempotency key.
    renewIdempotencyKey();
    // Explicit values rather than a bare reset() - reset() restores the
    // defaultValues captured at mount, which would re-seed the page-load date
    // instead of today's after a long-running session.
    reset(buildMultiFormInitialValue());
  };

  const handleFormReset = async () => {
    if (voucherForms?.length > 0) {
      const confirmation = await checkForConfirmation({
        msg: `Do you really want to clear all ${voucherForms.length} entries?`,
        isWarning: true
      });

      if (confirmation) {
        cleanEverything();
      }
    } else {
      cleanEverything();
    }
  };

  //   position: 'fixed',
  //   bottom: '4rem',
  //   right: '2rem',
  //   zIndex: 9999,
  //   backgroundColor: '#fff',
  //   padding: '0.625rem 2rem',
  //   borderRadius: '0.625rem',
  //   boxShadow: '0 0 10px rgba(0,0,0,0.1)',
  //   border: '1px solid var(--primary)'

  //#region for badge control
  const [voucherBadges, setVoucherBadges] = useState([]);

  useEffect(() => {
    setVoucherBadges((prev) => {
      const next = [...prev];
      while (next.length < voucherForms.length) next.push([]);
      return next.slice(0, voucherForms.length);
    });
  }, [voucherForms.length]);

  const addBadge = (voucherIndex, text, color) => {
    if (!text?.trim() || text?.length > 20) return;
    setVoucherBadges((prev) => {
      const copy = [...prev];
      if (copy[voucherIndex]?.length >= 5) return copy;
      copy[voucherIndex] = [...copy[voucherIndex], { text, color }];
      return copy;
    });
  };

  const removeBadge = (voucherIndex, badgeIndex) => {
    setVoucherBadges((prev) => {
      const copy = [...prev];
      copy[voucherIndex] = copy[voucherIndex]?.filter(
        (_, i) => i !== badgeIndex
      );
      return copy;
    });
  };
  //#endregion

  //#region Automatically open newly added voucher(s)
  const [openKeys, setOpenKeys] = useState([]);

  useEffect(() => {
    if (voucherForms.length > 0) {
      const lastIndex = voucherForms.length - 1;
      setOpenKeys((prev) =>
        Array.from(new Set([...prev, lastIndex.toString()]))
      );
    }
  }, [voucherForms.length]);

  const toggleItem = (key) => {
    setOpenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleAll = () => {
    if (openKeys.length === voucherForms.length) {
      setOpenKeys([]);
    } else {
      const allKeys = voucherForms.map((_, i) => i.toString());
      setOpenKeys(allKeys);
    }
  };

  //#endregion

  const onError = (formErrors) => {
    const erroredIndexes = Object?.keys(
      formErrors?.moduleWiseTransactions || {}
    )?.map((i) => i?.toString());
    setOpenKeys((prev) => Array?.from(new Set([...prev, ...erroredIndexes])));
  };

  const moduleWiseTransactions = useWatch({
    control,
    name: 'moduleWiseTransactions'
  });

  // useEffect(() => {
  //   if (!moduleWiseTransactions) return;

  //   const total = moduleWiseTransactions?.reduce((acc, txnGroup) => {
  //     const details = txnGroup?.moduleWiseTransactionDetails || [];

  //     // --- per voucher tot ---
  //     const { drSum, crSum } = details.reduce(
  //       (totals, item) => {
  //         const dr = parseFloat(item?.drAmount);
  //         const cr = parseFloat(item?.crAmount);

  //         totals.drSum += isNaN(dr) ? 0 : Math.abs(dr);
  //         totals.crSum += isNaN(cr) ? 0 : Math.abs(cr);

  //         return totals;
  //       },
  //       { drSum: 0, crSum: 0 }
  //     );

  //     // --- only include if DR == CR and greater than zero ---
  //     if (drSum > 0 && drSum === crSum) {
  //       acc += drSum;
  //     }

  //     return acc;
  //   }, 0);

  //   setValue('batchGrandTotal', amountFormatter(total.toFixed(2)));
  // }, [moduleWiseTransactions, setValue]);

  useEffect(() => {
    if (!moduleWiseTransactions) return;

    let isUnbalanced = false;
    let total = 0;
    let voucherNumber = null;

    moduleWiseTransactions.forEach((txnGroup, index) => {
      const details = txnGroup?.moduleWiseTransactionDetails || [];

      const { drSum, crSum } = details.reduce(
        (sum, i) => ({
          drSum: sum.drSum + Math.abs(parseFloat(i?.drAmount) || 0),
          crSum: sum.crSum + Math.abs(parseFloat(i?.crAmount) || 0)
        }),
        { drSum: 0, crSum: 0 }
      );

      if (drSum > 0 && drSum === crSum) {
        total += drSum;
      } else {
        isUnbalanced = true;
        voucherNumber = index + 1;
      }
    });

    setValue('batchGrandTotal', total?.toFixed(2));

    const currentError = !!errors?.batchGrandTotal;
    if (isUnbalanced && !currentError) {
      setError('batchGrandTotal', {
        type: 'manual',
        message: `Voucher # ${voucherNumber} : DR ≠ CR`
      });
    } else if (!isUnbalanced && currentError) {
      clearErrors('batchGrandTotal');
    }
  }, [moduleWiseTransactions, setValue, setError, clearErrors]);

  return (
    <>
      <AccPageTitle activeMenu={'Batch Voucher'} motherMenu={'Voucher'} />

      <div className="multi-voucher-container">
        <form
          onSubmit={handleSubmit(submitJournal, onError)}
          onKeyDown={blockImplicitSubmit}>
          <div className="tiles-card multi-voucher-block pt-3 px-3">
            <Row>
              {batchFields?.map((field, index) => (
                <Col
                  key={field?.label}
                  xs={12}
                  sm={6}
                  md={4}
                  lg={4}
                  xl={3}
                  className={
                    field?.name === 'batchReference' ? 'col-reference' : ''
                  }
                  // title={field?.label}
                >
                  <CommonInputFields
                    errors={errors}
                    control={control}
                    type={field?.type}
                    name={field?.name}
                    label={field?.label}
                    placeholder={field?.placeholder}
                    disabled={field?.disabled}
                    {...(field?.name === 'batchGrandTotal' && {
                      style: { textAlign: 'right' },
                      value: batchGrandTotal
                        ? amountFormatter(batchGrandTotal)
                        : ''
                    })}
                    {...(field?.type === 'datePicker' && {
                      readOnly: field?.disabled
                    })}
                    required={field?.required}
                    floatingLabel={false}
                    // noBottomMargin={true}
                  />
                </Col>
              ))}

              {voucherForms?.length > 1 && (
                <Col>
                  <div className="d-flex align-items-center justify-content-end">
                    <Button
                      size="sm"
                      variant={
                        openKeys.length === voucherForms.length
                          ? 'outline-danger'
                          : 'outline-success'
                      }
                      data-testid="voucher-toggle-all"
                      onClick={toggleAll}>
                      {openKeys.length === voucherForms.length
                        ? `Collapse ${voucherForms?.length}`
                        : `Expand ${voucherForms?.length}`}
                    </Button>
                  </div>
                </Col>
              )}
            </Row>
          </div>

          {dimensionLoading ? (
            <div className="tiles-card multi-voucher-block p-3 mb-3">
              <InputLoaderSkeleton
                count={dimensionFields?.length || 4}
                lg={6}
                xl={4}
              />
            </div>
          ) : (
            voucherForms?.map((voucher, voucherIndex) => {
              return (
                <VoucherAccordionItem
                  key={voucher.id || voucherIndex}
                  voucherForms={voucherForms}
                  voucherIndex={voucherIndex}
                  openKeys={openKeys}
                  toggleItem={toggleItem}
                  badges={voucherBadges[voucherIndex] || []}
                  addBadge={addBadge}
                  removeBadge={removeBadge}
                  deleteVoucher={deleteVoucher}
                  control={control}
                  errors={errors}
                  watch={watch}
                  getValues={getValues}
                  setValue={setValue}
                  clearErrors={clearErrors}
                  trigger={trigger}
                  activeOverlay={activeOverlay}
                  setActiveOverlay={setActiveOverlay}
                  dimensionFields={dimensionFields}
                  scePool={scePool}
                  addToScePool={addToScePool}
                />
              );
            })
          )}

          <div className="multi-voucher-buttons mt-3">
            <div
              className="d-flex align-items-center justify-content-end p-2 gap-3"
              style={{ width: '55%' }}>
              <Button
                type="button"
                variant="danger"
                data-testid="voucher-clear"
                onClick={handleFormReset}
                disabled={journalSubmitLoading}>
                {'Clear'}
              </Button>

              <Button
                type="submit"
                variant="success"
                data-testid="voucher-submit"
                disabled={journalSubmitLoading}>
                {'Submit'}
              </Button>
            </div>

            <div
              className="d-flex align-items-center justify-content-end pe-3"
              style={{ width: '45%' }}>
              <CommonTooltip text={'Voucher'} placement={'top'}>
                <Button
                  type="button"
                  className="p-0"
                  variant="none"
                  data-testid="voucher-add"
                  onClick={() => {
                    if (voucherForms.length >= MAX_VOUCHERS_PER_BATCH) {
                      notifyError(
                        `You can add a maximum of ${MAX_VOUCHERS_PER_BATCH} vouchers to a batch.`
                      );
                      return;
                    }
                    appendVoucher(buildNewVoucher());
                  }}
                  disabled={journalSubmitLoading}>
                  <MdAddCircle
                    size={36}
                    style={{
                      color: 'green'
                    }}
                  />
                </Button>
              </CommonTooltip>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

const batchFields = [
  {
    type: 'datePicker',
    name: 'batchDate',
    label: 'Batch Date',
    required: false,
    disabled: true
  },
  {
    type: 'text',
    name: 'batchReference',
    label: 'Reference',
    placeholder: 'Enter reference',
    disabled: false,
    required: false
  },
  {
    type: 'text',
    name: 'batchGrandTotal',
    label: 'Grand Total',
    placeholder: 'Auto-filled',
    disabled: true,
    required: false
  }
];
export default MultiVoucher365;
