import { API } from '@/accounting/api/endpoints';
import useGET from '@/accounting/hooks/use-get.hook';
import { postingKeyTypesMap } from '@/accounting/utils/constants';

// import SearchModal from '@/accounting/components/common/SearchModal';
// import { API as ReqAPI } from '@/requisition/api/endpoints';
// import RequisitionUseGet from '@/requisition/hooks/useGet';
// import { useLocation } from 'react-router-dom';

import { useCallback, useEffect, useState } from 'react';
import BankChequeSection from './components/BankChequeSection';
import styles from '../Journals.module.css';
import CurrencyRateSection from './components/CurrencyRateSection';
import EntryTable from './components/EntryTable/EntryTable';
import FormActions from './components/FormActions';
import VoucherHeaderForm from './components/VoucherHeaderForm';

import {
  getToday,
  journalDetailSingleRow
} from '@/accounting/components/GLmodule/Helpers365/initialConfiguration';
import {
  buildVoucherSections,
  CHEQUE_DATA_FIELD_NAMES
} from './config/voucherSections';
import { CONFIRM_MESSAGES } from './logic/validationMessages';
import { checkForConfirmation } from '@/accounting/utils/other-text';
import useCurrencyRates from './hooks/useCurrencyRates';
import useDimensionsField from './hooks/useDimensionsField';
import useJournalForm from './hooks/useJournalForm';
import useReconDropdown from './hooks/useReconDropdown';
import useVoucherAccounts from './hooks/useVoucherAccounts';
import useVoucherSubmit from './hooks/useVoucherSubmit';
import useVoucherTemplates from './hooks/useVoucherTemplates';

import useAccessPermission from '@/accounting/hooks/useAccessPermission';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { getActiveBranch } from '@/utilities/localStorage';
import useVoucherTotals from './hooks/useVoucherTotals';

const Journals = ({
  invoiceDataRefetch = () => {},
  invoiceEditData = {},
  hasInvoiceId = false,
  // getMenuName = () => {},
  resetInvoiceEditData = async () => {}
}) => {
  const activeBranch = getActiveBranch();
  const isActiveBranchCurrencyBDT =
    activeBranch?.currencyCode?.toLowerCase() === 'bdt';

  // const [reqID, setReqID] = useState('');
  const [reqAttachments, setReqAttachments] = useState([]);
  // const [showModal, setShowModal] = useState(false);
  const [saveTempModal, setSaveTempModal] = useState(false);
  const [tempName, setTempName] = useState('');
  const [includeChequeInfo, setIncludeChequeInfo] = useState(false);
  const [shouldResetForm, setShouldResetForm] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState(null);

  const [isResponsive, setIsResponsive] = useState(window.innerWidth <= 1980);

  const { hasPermission: hasSingleVoucherExcludePermission } =
    useAccessPermission(AccountingComponentCode.TaxPermission);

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
    documentTypeList
  });
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isDirty },
    trigger
  } = form;

  // -------------------- Recon (S/C/B) dropdown --------------------
  const { setReqUrl, setCurrentIndex, fetchAccountDetails } = useReconDropdown({
    setValue,
    getValues
  });

  useEffect(() => {
    if (!hasInvoiceId) return;

    if (invoiceEditData?.bankCheque?.id) {
      setValue('checkDetailsForm', 'yes');
      setIncludeChequeInfo(true);
    } else {
      setValue('checkDetailsForm', '');
      setIncludeChequeInfo(false);
    }
    fetchAccountDetails(invoiceEditData);
  }, [hasInvoiceId, invoiceEditData, shouldResetForm]);

  const transactionDetailsGlobalsList = watch('transactionDetailsGlobals');
  const selectedDocumentType = watch('voucherCategoryCode');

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
      setReqUrl,
      setCurrentIndex
    });

  // -------------------- All Dropdowns --------------------
  const isBankPath =
    selectedDocumentType === postingKeyTypesMap.get(3) && includeChequeInfo;

  const { data: { data: rateTypeOptions = [] } = {} } = useGET(
    `${API.GetDropdownForRateTypes}`
  );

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

  const {
    isRateLoaded,
    isRateTypeSelected,
    initialRatesRef,
    handleCurrencyCategory,
    getHelpingText
  } = useCurrencyRates({
    control,
    watch,
    setValue,
    hasInvoiceId,
    invoiceEditData,
    activeBranch,
    isActiveBranchCurrencyBDT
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

  //requisition
  // const { data: requisitionList } = RequisitionUseGet({
  //   apiEndpoint: API.get_requisition_dropdown__url
  // });
  // const requisitionListDD = requisitionList?.data?.map((item) => ({
  //   code: `${item?.code} (${item?.name})`,
  //   id: `${item?.code}`
  // }));

  // const { data: ReqAttachments } = RequisitionUseGet({
  //   apiEndpoint: `${ReqAPI.GET_ATTACHMENT_BY_ID}/${reqID}`,
  //   isEnable: Boolean(reqID)
  // });

  // #endregion

  // -------------------- Helper Functions --------------------
  // #region
  const { totalAmounts, remainingAmounts, exRemainingAmounts, amountInWords } =
    useVoucherTotals(transactionDetailsGlobalsList);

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
    includeChequeInfo,
    initialRatesRef,
    setActiveOverlay,
    setReqAttachments,
    setTempName,
    setShouldResetForm,
    resetInvoiceEditData,
    invoiceDataRefetch
  });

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
    rateTypeOptions,
    isRateLoaded,
    isRateTypeSelected,
    activeBranch,
    isActiveBranchCurrencyBDT,
    bankDropOptions,
    branchDropOptions,
    dimensionFields,
    templateDropOptions
  });

  //#endregion

  // -------------------- form management functions --------------------
  //#region
  // useEffect(() => {
  //   setReqAttachments(ReqAttachments?.data);
  // }, [ReqAttachments]);

  // useEffect(() => {
  //   if (watch('requisitionId')) {
  //     const ReqID = requisitionList?.data?.find(
  //       (item) => item.code === getValues('requisitionId')
  //     )?.id;
  //     setReqID(ReqID);
  //   }
  // }, [watch('requisitionId')]);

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
    // Back to today, not '' - these fields start pre-selected, so clearing them
    // to empty would mean re-checking "Include Cheque Information" hands back
    // blank pickers. One shared Date instance, so the passDate > expireDate
    // effect above can't fire on a sub-millisecond difference.
    const today = getToday();
    setValue('passDate', today, { shouldDirty: true });
    setValue('expireDate', today, { shouldDirty: true });
  };

  const handleVoucherCategoryChange = (data, field) => {
    if (field?.name === 'voucherCategoryId') {
      //chequeInfo
      resetChequeFromDataInformation();
      setIncludeChequeInfo(false);

      //generalInfo
      setValue('voucherCategoryCode', data?.code || '', { shouldDirty: true });
      setValue('referenceCode', '', { shouldDirty: true });
      setValue('paymentMode', '', { shouldDirty: true });
      setValue('templateId', '', { shouldDirty: true });
      setValue(
        'transactionDetailsGlobals',
        [
          {
            ...journalDetailSingleRow,
            serialNo: 1
          },
          {
            ...journalDetailSingleRow,
            serialNo: 2
          }
        ],
        { shouldDirty: true }
      );
    }
  };

  /**
   * Same rule as batch voucher (VoucherAccordionItem.jsx): turning "Include
   * Cheque Information" OFF drops bankCheque from the payload, so warn that the
   * cheque entries won't be saved - but only when there are any. The values stay
   * in the form on purpose so an accidental uncheck can just be re-checked;
   * useVoucherSubmit.js strips bankCheque regardless, so nothing junk is sent.
   * Cancelling leaves both the checkbox and the values untouched.
   */
  const handleChequeBox = async (ev) => {
    const isChecked = ev?.target?.checked;

    if (isChecked) {
      setIncludeChequeInfo(true);
      return;
    }

    const hasChequeData = CHEQUE_DATA_FIELD_NAMES.some(
      (fieldName) => !!getValues(fieldName)
    );

    if (hasChequeData) {
      const confirmed = await checkForConfirmation({
        msg: CONFIRM_MESSAGES.discardChequeInfo,
        isWarning: true,
        confirmButtonText: 'Yes, leave it out'
      });

      if (!confirmed) return;
    }

    setIncludeChequeInfo(false);
  };

  const handleIsIgnore = (ev) => {
    const isChecked = ev?.target?.checked;

    // Set the voucher-level checkbox
    setValue('isIgnore', isChecked, { shouldDirty: true });

    // Batch update all transaction rows to match
    if (transactionDetailsGlobalsList?.length > 0) {
      transactionDetailsGlobalsList.forEach((_, index) => {
        setValue(`transactionDetailsGlobals.${index}.isIgnore`, isChecked, {
          shouldDirty: true
        });
      });
    }
  };

  const rowExcludedFromTax = () => {
    const currentRows = getValues('transactionDetailsGlobals');
    const allChecked =
      currentRows?.every((row) => row?.isIgnore === true) ?? false;
    setValue('isIgnore', allChecked, { shouldDirty: true });
  };

  //#endregion

  const isReady = !!watch('voucherCategoryId') && !!watch('transDate');

  return (
    <div className="p-3">
      <form onSubmit={handleSubmit(submitJournal, onInvalidSubmit)}>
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
                title="Checks or unchecks every row's own Ex. Tax box below - a shortcut only, not sent to the server on its own.">
                Exclude Tax
              </label>
              <input
                type="checkbox"
                className="form-check-input mt-0"
                id="val-isIgnore"
                name="val-isIgnore"
                checked={!!watch('isIgnore')}
                onChange={handleIsIgnore}
              />
            </div>
          </div>
        )}

        {commonSections
          ?.filter((field) => {
            if (selectedDocumentType === postingKeyTypesMap.get(3)) {
              return field?.name === 'chequeInfo' || true;
            } else {
              return field?.name !== 'chequeInfo';
            }
          })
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
                <div className="d-flex flex-wrap gap-3">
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
                  />

                  {/* TEMP: hidden pending backend rate-calculation work.
                      Rate Type + the 3 rate fields (all of
                      currencyRateSection - see voucherSections.js) are
                      hardcoded to 1 via initialConfiguration.js's
                      initialValues, useJournalForm.js's edit-mode
                      hydration, and useCurrencyRates.js's resets, so
                      validation (SingleVoucherValidation.js) still passes
                      with this section hidden. useVoucherSubmit.js's final
                      payload also hardcodes these independently. REVERT:
                      uncomment this block and restore the null
                      defaults/hydration/resets and the real payload
                      calculation once the backend is ready.

                  <CurrencyRateSection
                    section={commonSections?.find(
                      (s) => s?.name === 'currencyInfo'
                    )}
                    control={control}
                    errors={errors}
                    watch={watch}
                    setValue={setValue}
                    getHelpingText={getHelpingText}
                    handleCurrencyCategory={handleCurrencyCategory}
                  />
                  */}
                </div>
              )}

              {/* {section?.name === 'templateSelection' && (
                <TemplateSelect
                  section={section}
                  control={control}
                  errors={errors}
                  handleTemplateChange={handleTemplateChange}
                />
              )} */}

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
                  rowExcludedFromTax={rowExcludedFromTax}
                  transactionRow={transactionRow}
                  append={append}
                  remove={handleRemoveRow}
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
                    includeChequeInfo={includeChequeInfo}
                    handleChequeBox={handleChequeBox}
                    passDate={passDate}
                    setValue={setValue}
                  />
                </div>
              )}
            </fieldset>
          ))}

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
