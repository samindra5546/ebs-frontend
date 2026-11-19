// --- third-party packages ---
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// import { useLocation } from 'react-router-dom';
import { useSearchParams } from 'react-router-dom';

// --- @accounting module ---
// import SearchModal from '@accounting/components/common/SearchModal';
import { API } from '@accounting/api/endpoints';
import {
  defaultRowIsIgnore,
  isBankVoucherCode,
  journalDetailSingleRow
} from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import { VOUCHER_RULE_ERROR_KEY } from '@accounting/components/GLmodule/Helpers365/SingleVoucherValidation';
import useVoucherRateFields from '@accounting/components/GLmodule/Helpers365/useVoucherRateFields';
import PreviewInvoiceAttachments from '@accounting/components/invoice/PreviewInvoiceAttachments';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifyError } from '@accounting/utils/customToast';
import { blockImplicitSubmit } from '@accounting/utils/focusUtils';

// --- other modules ---
import {
  AccountingComponentCode,
  RequisitionComponentCode
} from '@/constants/PermissionComponentCode';
import { REQUISITION_BASE_URL } from '@/constants/ServerEndpoints';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import requisitionAPI from '@requisition/helpers/requisitionAPI';

// --- local ---
import BankChequeSection from './components/BankChequeSection';
import BankReferenceModal from './components/BankReferenceModal';
import CurrencyRateSection from './components/CurrencyRateSection';
import EntryTable from './components/EntryTable/EntryTable';
import FormActions from './components/FormActions';
import RequisitionViewAction from './components/RequisitionViewAction';
import TemplateSelect from './components/TemplateSelect';
import VoucherHeaderForm from './components/VoucherHeaderForm';
import { buildVoucherSections } from './config/voucherSections';
import useBankReference from './hooks/useBankReference';
import useDimensionsField from './hooks/useDimensionsField';
import useJournalForm from './hooks/useJournalForm';
import useReconDropdown from './hooks/useReconDropdown';
import useRequisitionLink from './hooks/useRequisitionLink';
import useVoucherAccounts from './hooks/useVoucherAccounts';
import useVoucherSubmit from './hooks/useVoucherSubmit';
import useVoucherTemplates from './hooks/useVoucherTemplates';
import useVoucherTotals from './hooks/useVoucherTotals';
import { BANK_REFERENCE_MODE } from './logic/bankReference';
import headerStyles from './components/VoucherHeader.module.css';
import styles from '../Journals.module.css';

const Journals = ({
  invoiceDataRefetch = () => {},
  invoiceEditData = {},
  hasInvoiceId = false,
  // getMenuName = () => {},
  resetInvoiceEditData = async () => {}
}) => {
  const activeBranch = getActiveBranch();
  const { companyInfo } = useUserContext();

  // const [reqID, setReqID] = useState('');
  const [reqAttachments, setReqAttachments] = useState([]);
  // const [showModal, setShowModal] = useState(false);
  const [saveTempModal, setSaveTempModal] = useState(false);
  const [tempName, setTempName] = useState('');
  // `includeChequeInfo` (the old "Include Cheque Information" checkbox) is gone -
  // cheque info is now a collapsible accordion inside BankChequeSection, always
  // applicable on the bank path, so there is no include/exclude state to hold.
  const [shouldResetForm, setShouldResetForm] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState(null);

  const [isResponsive, setIsResponsive] = useState(window.innerWidth <= 1980);

  const { hasPermission: hasSingleVoucherExcludePermission } =
    useAccessPermission(AccountingComponentCode.TaxPermission);

  // Checked against THIS page's menu codes: the single voucher menu needs
  // ViewRequisition (1200) assigned for the Requisition field's View button.
  const { hasPermission: hasViewRequisitionPermission } = useAccessPermission(
    RequisitionComponentCode.ViewRequisition
  );

  useEffect(() => {
    const handleResize = () => {
      setIsResponsive(window.innerWidth <= 1980);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // const postingKeyCategoryTypesMap = new Map([
  //   ['/supplier-invoice', 1],
  //   ['/customer-invoice', 2],
  //   ['/bank-payment', 3],
  //   ['/jv-entry', 4]
  // ]);

  // const location = useLocation();
  // const { pathname } = location || {};

  // const currentPostingKeyCategoryId = getMenuName({
  //   pathname,
  //   MapToCheck: postingKeyCategoryTypesMap
  // });

  //financial year info
  const { data: yearInfo } = useGET(API.FinancialDateTransaction);

  const { data: documentTypeList } = useGET(
    API.DOCUMENT_TYPES_DD

    //   {
    //   typeId: currentPostingKeyCategoryId
    // }
  );

  const { form, transactionRow, append, remove, replace } = useJournalForm({
    hasInvoiceId,
    invoiceEditData,
    documentTypeList,
    financialPeriod: yearInfo?.data
  });
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isDirty, isSubmitted },
    trigger
  } = form;

  // -------------------- Recon (S/C/B) dropdown --------------------
  const [scePool, setScePool] = useState([]);

  const addToScePool = useCallback((items) => {
    const incoming = (Array.isArray(items) ? items : [items]).filter(
      (item) => item?.id
    );
    if (incoming.length === 0) return;

    setScePool((prev) => {
      const seen = new Set(prev.map((item) => item?.id));
      const added = [];
      for (const item of incoming) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        added.push(item);
      }
      return added.length > 0 ? [...prev, ...added] : prev;
    });
  }, []);

  const { setReqUrl, setCurrentIndex, fetchAccountDetails } = useReconDropdown({
    setValue,
    getValues,
    onSavedPartyLoaded: addToScePool
  });

  useEffect(() => {
    if (!hasInvoiceId) return;

    // Both of these existed only to drive the removed checkbox: `checkDetailsForm`
    // was the yup `.when()` key for the cheque fields (now keyed on
    // voucherCategoryCode instead - see SingleVoucherValidation.js) and
    // setIncludeChequeInfo toggled the section open. Commented rather than
    // deleted so the edit-mode hydration path stays easy to restore.
    // NOTE: `checkDetailsForm` is NOT part of the submit payload (useVoucherSubmit
    // builds an explicit whitelist), so nothing wire-level is lost here.
    // if (invoiceEditData?.bankCheque?.id) {
    //   setValue('checkDetailsForm', 'yes');
    // } else {
    //   setValue('checkDetailsForm', '');
    // }
    fetchAccountDetails(invoiceEditData);
  }, [hasInvoiceId, invoiceEditData, shouldResetForm]);

  const transactionDetailsGlobalsList = watch('transactionDetailsGlobals');
  const selectedDocumentType = watch('voucherCategoryCode');

  // The voucher-wide balance rules (total positive, Dr === Cr, excluded
  // Dr === Cr) run over every row at once, so - unlike the per-field rules -
  // there is no single field name RHF can clear them at: it only ever
  // sets/unsets at the exact name it revalidated. Without this the inline
  // message would appear on submit and then never go away, however the user
  // fixed the totals. Re-validating the message's own key clears it and puts
  // it back if the voucher is unbalanced again.
  //
  // Twin of the effect in Voucher365.jsx - see the long comment there for why
  // it is an effect (CommonInputFields fires onChangeCustom BEFORE committing
  // the value, and yup snapshots synchronously) and why both gates matter.
  const arrayRuleInputs = useMemo(
    () =>
      (transactionDetailsGlobalsList ?? [])
        .map(
          (row) =>
            `${row?.drAmount ?? ''}|${row?.crAmount ?? ''}|${row?.isIgnore ? 1 : 0}`
        )
        .join(','),
    [transactionDetailsGlobalsList]
  );
  const lastArrayRuleInputs = useRef(arrayRuleInputs);

  useEffect(() => {
    if (lastArrayRuleInputs.current === arrayRuleInputs) return;
    lastArrayRuleInputs.current = arrayRuleInputs;
    if (!isSubmitted) return;
    trigger(VOUCHER_RULE_ERROR_KEY);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrayRuleInputs, isSubmitted]);

  // Deleting a whole row must not silently drop that row's existing
  // attachments - once `remove(index)` splices the row out of
  // transactionDetailsGlobals, its own deletedAttachmentIds goes with it, so
  // the backend never learns those attachments should be removed. Capture
  // them into the form-level deletedRowAttachmentIds before removing.
  const handleRemoveRow = (index) => {
    const existingIds = (
      getValues(`transactionDetailsGlobals.${index}.attachment`) ?? []
    )
      .filter((att) => att?.isExisting && att?.id != null)
      .map((att) => att.id);

    if (existingIds.length > 0) {
      setValue('deletedRowAttachmentIds', [
        ...(getValues('deletedRowAttachmentIds') ?? []),
        ...existingIds
      ]);
    }

    remove(index);
  };

  // -------------------- Dynamic dimensions --------------------
  const {
    dimensionFields,
    flatDimensionIds,
    getOptions,
    dimensionDropdownHandler,
    handleDimensionChange
  } = useDimensionsField({
    getValues,
    setValue,
    hasInvoiceId,
    invoiceEditData
  });

  // -------------------- Chart of accounts (GL) --------------------
  const { allGlFiltered, getSelectedValueGlName, getItemFromParentGlTable } =
    useVoucherAccounts({
      watch,
      setValue,
      getValues,
      clearErrors,
      trigger,
      errors,
      setReqUrl,
      setCurrentIndex
    });

  // -------------------- All Dropdowns --------------------
  // Bank-payment vouchers always carry cheque info now; collapsing the
  // accordion is presentation only and must not change what gets submitted.
  const isBankPath = isBankVoucherCode(selectedDocumentType);

  //bank dropdown
  const { data: bankDropOptions } = useGET(API.DROPDOWN_BANK, null, isBankPath);

  //branch dropdown
  const branchURL = watch('bankId')
    ? `${API.DROPDOWN_BANK_BRANCH}?bankId=${watch('bankId')}`
    : `${API.DROPDOWN_BANK_BRANCH}`;

  const { data: branchDropOptions } = useGET(
    branchURL,
    null,
    isBankPath && !!watch('bankId')
  );

  // Rate Type + one rate input per reporting currency, all derived from
  // company setup (hasIATARate, reportingCurrencies) rather than a hardcoded
  // USD/BDT pair. Shared with batch voucher - see useVoucherRateFields.js.
  // On edit the master's own saved rates win while the voucher still carries
  // the date it was booked on, so re-saving can't re-book it at today's rate.
  const {
    conversionRates,
    isRateLoaded,
    rateTypeOptions,
    showRateType,
    rateTypeCode,
    rateCurrencies,
    handleRateTypeChange,
    handleRateEdited,
    getHelpingText
  } = useVoucherRateFields({
    watch,
    setValue,
    transDate: watch('transDate'),
    activeBranch,
    companyInfo,
    savedRateInformation: hasInvoiceId
      ? invoiceEditData?.rateInformation
      : null,
    savedTransDate: invoiceEditData?.transDate
  });

  // -------------------- Templates --------------------
  const {
    templateDropOptions,
    handleTemplateChange,
    handleTemplateValidation,
    handleTemplateAdd,
    handleTemplateUpdate,
    templateLoading,
    templateUpdateInProgress
  } = useVoucherTemplates({
    watch,
    getValues,
    setValue,
    trigger,
    replace,
    tempName,
    setTempName,
    setSaveTempModal,
    fetchAccountDetails
  });

  const [searchParams] = useSearchParams();
  const editTemplateId = hasInvoiceId ? null : searchParams.get('templateId');
  const editTemplateName = searchParams.get('templateName') ?? '';
  const editTemplateCategoryId = searchParams.get('voucherCategoryId');
  const editTemplateLoadedRef = useRef(false);

  useEffect(() => {
    if (!editTemplateId || editTemplateLoadedRef.current) return;
    if (!documentTypeList?.data) return;
    editTemplateLoadedRef.current = true;

    const category = documentTypeList.data.find(
      (item) => String(item?.id) === String(editTemplateCategoryId)
    );
    if (category) {
      setValue('voucherCategoryId', category.id, { shouldDirty: true });
      setValue('voucherCategoryCode', category.code || '', {
        shouldDirty: true
      });
    }

    handleTemplateChange({ id: editTemplateId, name: editTemplateName }).catch(
      () => notifyError('Could not load the template.')
    );
  }, [editTemplateId, editTemplateCategoryId, documentTypeList?.data]);

  const {
    requisitionOptions,
    selectedRequisitionId,
    requisitionAttachments
  } = useRequisitionLink({
    control,
    savedRequisitionNo: hasInvoiceId ? invoiceEditData?.requisitionNo : null,
    savedVoucherAttachments: hasInvoiceId
      ? invoiceEditData?.voucherAttachments
      : undefined
  });

  // #endregion

  // -------------------- Helper Functions --------------------
  // #region
  const { totalAmounts, remainingAmounts, exRemainingAmounts, amountInWords } =
    useVoucherTotals(transactionDetailsGlobalsList, activeBranch?.currencyCode);

  // -------------------- Submit / reset / attachments --------------------
  const {
    deletedIds,
    storeDeletedIds,
    resetForm,
    submitJournal,
    onInvalidSubmit,
    journalSubmitLoading,
    journalUpdateLoading,
    attachmentLoading,
    attachmentUpdateLoading
  } = useVoucherSubmit({
    control,
    watch,
    getValues,
    setValue,
    reset,
    totalAmounts,
    hasInvoiceId,
    invoiceEditData,
    isBankPath,
    flatDimensionIds,
    // usdToBranchCurrencyRate / exchangeRateInfo - the same GetConversionRate
    // rows useVoucherRateFields already loaded for this voucher's transDate, so
    // the submit builder doesn't fire a second identical query.
    activeBranch,
    conversionRates,
    rateTypeCode,
    setActiveOverlay,
    setReqAttachments,
    setTempName,
    setShouldResetForm,
    resetInvoiceEditData,
    invoiceDataRefetch
  });

  const {
    bankReferenceDialog,
    openCopyReference,
    requestBankReference,
    applyBankReference,
    closeBankReference
  } = useBankReference({
    getValues,
    setValue,
    savedRows: hasInvoiceId
      ? (invoiceEditData?.moduleWiseTransactionDetails ?? [])
      : null
  });

  const submitWithBankReference = (data) => {
    if (requestBankReference(getValues('transactionDetailsGlobals'))) return;
    return submitJournal(data);
  };

  const handleBankReferenceApply = (choice) => {
    const mode = applyBankReference(choice);
    if (mode === BANK_REFERENCE_MODE.SUBMIT)
      handleSubmit(submitJournal, onInvalidSubmit)();
  };

  // const getCurrentBalance = (index) => {
  //   const currentDrAmount =
  //     transactionDetailsGlobalsList?.[index]?.drAmount ?? 0;
  //   const currentCrAmount =
  //     transactionDetailsGlobalsList?.[index]?.crAmount ?? 0;
  //   const currentBalance =
  //     transactionDetailsGlobalsList?.[index]?.currentBalance ?? 0;
  //   const currAccTypeId = parseInt(
  //     transactionDetailsGlobalsList?.[index]?.currentAccTypeId
  //   );
  //
  //   const _currentBalance =
  //     parseFloat(currentBalance || 0) +
  //     (parseFloat(currentDrAmount || 0) - parseFloat(currentCrAmount || 0));
  //
  //   const { amount, transactionType } = formatTransaction(
  //     currAccTypeId,
  //     _currentBalance
  //   );
  //   if (
  //     ((currAccTypeId === ChartOfAccounts.Asset ||
  //       currAccTypeId === ChartOfAccounts.Expense) &&
  //       transactionType === 'Cr.') ||
  //     ((currAccTypeId === ChartOfAccounts.Liability ||
  //       currAccTypeId === ChartOfAccounts.Equity ||
  //       currAccTypeId === ChartOfAccounts.Income) &&
  //       transactionType === 'Dr.')
  //   )
  //     return (
  //       <span className="text-danger">
  //         C.B. : {amount ?? 0} {transactionType}
  //       </span>
  //     );
  //   return (
  //     <span>
  //       C.B. : {amount ?? 0}
  //       {transactionType}
  //     </span>
  //   );
  // };

  // const handleCloseModal = () => {
  //   setShowModal(false);
  // };

  //#endregion

  // -------------------- Page Configuration --------------------
  //#region

  const { data: allRefList } = useGET(API.REF_DD);
  const allRefOptions =
    allRefList?.data?.map((item) => ({
      label: `${item?.name}`,
      value: `${item?.name}`
    })) || [];

  const [refOptions, setRefOptions] = useState(allRefOptions);

  const { commonSections, centerSetupSection } = buildVoucherSections({
    documentTypeList,
    bankDropOptions,
    branchDropOptions,
    dimensionFields,
    templateDropOptions,
    requisitionOptions
  });

  //#endregion

  // -------------------- form management functions --------------------
  //#region

  const passDate = watch('passDate');
  const expireDate = watch('expireDate');

  const handleDateChange = useCallback(() => {
    if (new Date(passDate) > new Date(expireDate)) {
      setValue('expireDate', passDate, { shouldDirty: true });
      clearErrors('expireDate');
    }
  }, [passDate, expireDate, setValue, clearErrors]);

  useEffect(() => {
    handleDateChange();
  }, [passDate, handleDateChange]);

  const resetChequeFromDataInformation = () => {
    setValue('bankId', '', { shouldDirty: true });
    setValue('bankBranchId', '', { shouldDirty: true });
    setValue('bankAccountNo', '', { shouldDirty: true });
    setValue('party', '', { shouldDirty: true });
    setValue('chequeNo', '', { shouldDirty: true });
    setValue('chequeType', '', { shouldDirty: true });
    setValue('passDate', '', { shouldDirty: true });
    setValue('expireDate', '', { shouldDirty: true });
  };

  const handleVoucherCategoryChange = (data, field) => {
    if (field?.name === 'voucherCategoryId') {
      //chequeInfo
      resetChequeFromDataInformation();

      setScePool([]);

      //generalInfo
      setValue('voucherCategoryCode', data?.code || '', { shouldDirty: true });
      setValue('referenceCode', '', { shouldDirty: true });
      setValue('paymentMode', '', { shouldDirty: true });
      setValue('templateId', '', { shouldDirty: true });
      const isIgnore = defaultRowIsIgnore(data?.code);
      setValue(
        'transactionDetailsGlobals',
        [
          {
            ...journalDetailSingleRow,
            isIgnore,
            serialNo: 1
          },
          {
            ...journalDetailSingleRow,
            isIgnore,
            serialNo: 2
          }
        ],
        { shouldDirty: true }
      );
    }
  };

  // Voucher-wide "Include Tax" - same as batch's (VoucherAccordionItem.jsx):
  // a UI-only shortcut over every row's own isIgnore, inverted ("included" =
  // isIgnore false). Checked state is derived from the rows rather than
  // stored, so on edit it reflects the saved rows instead of whatever
  // voucher-level isIgnore the master happened to carry.
  const isEveryRowTaxIncluded =
    transactionDetailsGlobalsList?.length > 0 &&
    transactionDetailsGlobalsList.every((row) => !row?.isIgnore);

  const handleIncludeTaxForAllRows = (ev) => {
    const isIncluded = ev?.target?.checked;
    transactionDetailsGlobalsList?.forEach((_, index) => {
      setValue(`transactionDetailsGlobals.${index}.isIgnore`, !isIncluded, {
        shouldDirty: true
      });
    });
  };

  //#endregion

  const isReady = !!watch('voucherCategoryId') && !!watch('transDate');

  return (
    <div className="p-3">
      <form
        onSubmit={handleSubmit(submitWithBankReference, onInvalidSubmit)}
        onKeyDown={blockImplicitSubmit}>
        {hasSingleVoucherExcludePermission && (
          <div className="d-flex justify-content-end mb-2">
            <div
              className={`d-flex align-items-center gap-2 px-2 py-1 ${
                styles['table-container']
              } ${isReady ? '' : styles['blur']}`}
              style={{
                backgroundColor: 'rgba(255, 193, 7, 0.15)',
                borderRadius: '0.375rem'
              }}>
              <label
                className="col-form-label fw-bold mb-0"
                htmlFor="val-isIgnore"
                title="Checks or unchecks every row's own Incl. Tax box below - a shortcut only, not sent to the server on its own.">
                Include Tax
              </label>
              <input
                type="checkbox"
                className="form-check-input mt-0"
                id="val-isIgnore"
                name="val-isIgnore"
                checked={isEveryRowTaxIncluded}
                onChange={handleIncludeTaxForAllRows}
              />
            </div>
          </div>
        )}

        {commonSections
          // Cheque info only exists on the bank-payment path - same gate batch
          // voucher applies in VoucherAccordionItem.jsx. (Was written as
          // `field?.name === 'chequeInfo' || true`, which reads like a filter
          // but is a tautology; every other section shows regardless.)
          ?.filter((field) => isBankPath || field?.name !== 'chequeInfo')
          // currencyInfo is rendered together with generalInfo inside one
          // shared grid (single header row) — skip its standalone fieldset.
          ?.filter((section) => section?.name !== 'currencyInfo')
          ?.map((section) => (
            <fieldset
              key={section?.name}
              style={{
                padding: '0.25rem',
                marginBottom: '0.25rem'
              }}>
              {section?.name === 'generalInfo' && (
                <div className={headerStyles['header-grid']}>
                  <VoucherHeaderForm
                    section={section}
                    control={control}
                    errors={errors}
                    yearInfo={yearInfo}
                    selectedDocumentType={selectedDocumentType}
                    handleVoucherCategoryChange={handleVoucherCategoryChange}
                    refOptions={refOptions}
                    setRefOptions={setRefOptions}
                    setValue={setValue}
                    isEditMode={hasInvoiceId}
                    fieldActions={
                      hasViewRequisitionPermission
                        ? {
                            requisitionId: (
                              <RequisitionViewAction
                                requisitionId={selectedRequisitionId}
                              />
                            )
                          }
                        : undefined
                    }
                  />

                  <CurrencyRateSection
                    control={control}
                    errors={errors}
                    watch={watch}
                    isRateLoaded={isRateLoaded}
                    rateTypeOptions={rateTypeOptions}
                    showRateType={showRateType}
                    rateCurrencies={rateCurrencies}
                    transDate={watch('transDate')}
                    handleRateTypeChange={handleRateTypeChange}
                    handleRateEdited={handleRateEdited}
                    getHelpingText={getHelpingText}
                  />
                </div>
              )}

              {section?.name === 'templateSelection' && (
                <TemplateSelect
                  section={section}
                  control={control}
                  errors={errors}
                  handleTemplateChange={handleTemplateChange}
                />
              )}

              {section?.name === 'journalDetails' && (
                <EntryTable
                  isResponsive={isResponsive}
                  isReady={isReady}
                  control={control}
                  errors={errors}
                  watch={watch}
                  getValues={getValues}
                  setValue={setValue}
                  allGlFiltered={allGlFiltered}
                  getSelectedValueGlName={getSelectedValueGlName}
                  activeOverlay={activeOverlay}
                  setActiveOverlay={setActiveOverlay}
                  centerSetupSection={centerSetupSection}
                  getOptions={getOptions}
                  handleDimensionChange={handleDimensionChange}
                  dimensionDropdownHandler={dimensionDropdownHandler}
                  hasExcludePermission={hasSingleVoucherExcludePermission}
                  scePool={scePool}
                  addToScePool={addToScePool}
                  transactionRow={transactionRow}
                  append={append}
                  remove={handleRemoveRow}
                  onCopyReference={openCopyReference}
                  totalAmounts={totalAmounts}
                  remainingAmounts={remainingAmounts}
                  exRemainingAmounts={exRemainingAmounts}
                  amountInWords={amountInWords}
                  journalDetailSingleRow={journalDetailSingleRow}
                />
              )}

              {/* {section?.name === 'attachmentInfo' && (
                <AttachmentsSection
                  control={control}
                  errors={errors}
                  hasInvoiceId={hasInvoiceId}
                  deletedIds={deletedIds}
                  storeDeletedIds={storeDeletedIds}
                  invoiceEditData={invoiceEditData}
                  reqAttachments={reqAttachments}
                  requisitionListDD={requisitionListDD}
                />
              )} */}

              {section?.name === 'chequeInfo' && (
                <div
                  className={`${styles['table-container']} ${
                    isReady ? '' : styles['blur']
                  }`}>
                  <BankChequeSection
                    section={section}
                    control={control}
                    errors={errors}
                    passDate={passDate}
                    setValue={setValue}
                  />
                </div>
              )}
            </fieldset>
          ))}

        {requisitionAttachments.length > 0 && (
          <div style={{ padding: '0.25rem', marginBottom: '0.25rem' }}>
            <PreviewInvoiceAttachments
              title="Requisition Attachments"
              files={requisitionAttachments}
              fileBaseUrl={REQUISITION_BASE_URL}
              axiosInstance={requisitionAPI}
              hideDeleteBtn
            />
          </div>
        )}

        <FormActions
          watch={watch}
          hasInvoiceId={hasInvoiceId}
          isDirty={isDirty}
          resetForm={resetForm}
          handleTemplateValidation={handleTemplateValidation}
          templateUpdateInProgress={templateUpdateInProgress}
          journalSubmitLoading={journalSubmitLoading}
          attachmentLoading={attachmentLoading}
          attachmentUpdateLoading={attachmentUpdateLoading}
          journalUpdateLoading={journalUpdateLoading}
          saveTempModal={saveTempModal}
          setSaveTempModal={setSaveTempModal}
          tempName={tempName}
          setTempName={setTempName}
          templateLoading={templateLoading}
          handleTemplateUpdate={handleTemplateUpdate}
          handleTemplateAdd={handleTemplateAdd}
        />
      </form>

      {bankReferenceDialog && (
        <BankReferenceModal
          mode={bankReferenceDialog.mode}
          bankRows={bankReferenceDialog.bankRows}
          hasOtherRows={bankReferenceDialog.hasOtherRows}
          initialSelectedIndex={bankReferenceDialog.selectedIndex}
          onApply={handleBankReferenceApply}
          onClose={closeBankReference}
        />
      )}

      {/* <SearchModal
        show={showModal}
        onClose={handleCloseModal}
        criteria={'c'}
        size={'lg'}
        getItemFromParentGlTable={getItemFromParentGlTable}
        status={true}
        hasScrollAnimation={false}
        customQuery="&isReconGL="
      /> */}
    </div>
  );
};

export default Journals;
