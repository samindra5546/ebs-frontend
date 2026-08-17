import { useEffect, useRef, useState } from 'react';
import { Accordion, OverlayTrigger, Tooltip, useAccordionButton } from 'react-bootstrap';
import { MdAdd, MdClose, MdRemove } from 'react-icons/md';
import Voucher365 from '../Voucher365';
import CommonInputFields from '../../common/CommonInputFields';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import { getActiveBranch } from '../../../../utilities/localStorage';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '../../../utils/commonFunc';
import { fnMaxValueDate, fnMinValueDate } from './VoucherCommonFunction';
import { BiInfoCircle } from 'react-icons/bi';
import useAccessPermission from '../../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../../constants/PermissionComponentCode';
import { postingKeyTypesMap } from '../../../utils/constants';
import { useUserContext } from '@/context/UserProvider';
import useVoucherRateFields from './useVoucherRateFields';
import { rateFieldName } from './rateInformation';
import BankChequeSection from '../Journals/components/BankChequeSection';
import { buildChequeFields } from '../Journals/config/voucherSections';
import styles from '../Journals.module.css';

// Native <textarea> `resize` doesn't reliably reflow flex siblings when
// dragged (a well-known browser quirk - the resize handle grows the box
// independently of the flex algorithm's live redistribution). So the
// Particular field's width is driven by this custom drag handle instead:
// it sets an explicit flex-basis in px, while every sibling field stays
// `flex: 1` and shrinks/grows to fill whatever's left - genuine flex
// reflow, not the native (and unreliable) resize handle.
const PARTICULAR_MIN_WIDTH = 160;
const PARTICULAR_MAX_WIDTH = 640;

// Dedicated expand/collapse control for the accordion header. The header row
// also hosts the "Exclude Tax" checkbox, so it can no longer be a single big
// Accordion.Header button (react-bootstrap's default) - that would toggle
// the accordion on ANY click in the row, including the checkbox. Instead the
// header is a plain, non-toggling div, and only this icon (via
// useAccordionButton, the same context react-bootstrap's own header button
// uses internally) drives expand/collapse.
const AccordionToggleIcon = ({ eventKey, isExpanded }) => {
  const handleClick = useAccordionButton(eventKey);
  return (
    <button
      type="button"
      className="multi-voucher-toggle-btn d-flex align-items-center justify-content-center border-0"
      style={{
        width: '1.75rem',
        height: '1.75rem',
        padding: 0,
        lineHeight: 1,
        borderRadius: '0.375rem'
      }}
      onClick={handleClick}
      aria-label={isExpanded ? 'Collapse voucher' : 'Expand voucher'}
      title={isExpanded ? 'Collapse' : 'Expand'}>
      {isExpanded ? <MdRemove size={18} /> : <MdAdd size={18} />}
    </button>
  );
};

const VoucherAccordionItem = ({
  voucherForms,
  voucherIndex,
  openKeys,
  toggleItem,
  badges,
  removeBadge,
  deleteVoucher,
  control,
  errors,
  watch,
  getValues,
  setValue,
  clearErrors,
  trigger,
  activeOverlay,
  setActiveOverlay,
  ...rest
}) => {
  const activeBranch = getActiveBranch();
  const { companyInfo } = useUserContext();

  // Only used by the tag section, commented out below.
  // const [badgeText, setBadgeText] = useState('');
  // const [badgeColor, setBadgeColor] = useState('#ee3232');

  const key = voucherIndex?.toString();
  const rowIndexKey = `moduleWiseTransactions.${voucherIndex}`;

  // Custom drag-to-resize for the Particular field - see the comment on
  // PARTICULAR_MIN_WIDTH above for why this replaces the native textarea
  // resize handle.
  const [particularWidth, setParticularWidth] = useState(PARTICULAR_MAX_WIDTH);
  const dragState = useRef({ startX: 0, startWidth: 0 });

  const stopResizingParticular = () => {
    document.removeEventListener('mousemove', handleParticularResize);
    document.removeEventListener('mouseup', stopResizingParticular);
  };

  const handleParticularResize = (e) => {
    const delta = e.clientX - dragState.current.startX;
    const next = Math.min(
      Math.max(dragState.current.startWidth + delta, PARTICULAR_MIN_WIDTH),
      PARTICULAR_MAX_WIDTH
    );
    setParticularWidth(next);
  };

  const startResizingParticular = (e) => {
    e.preventDefault();
    dragState.current = { startX: e.clientX, startWidth: particularWidth };
    document.addEventListener('mousemove', handleParticularResize);
    document.addEventListener('mouseup', stopResizingParticular);
  };

  const handleParticularResizeKeyDown = (e) => {
    const step = 20;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setParticularWidth((w) => Math.max(w - step, PARTICULAR_MIN_WIDTH));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setParticularWidth((w) => Math.min(w + step, PARTICULAR_MAX_WIDTH));
    }
  };

  // Safety net in case the accordion item unmounts mid-drag (e.g. voucher
  // removed while resizing).
  useEffect(() => stopResizingParticular, []);

  const { data: yearInfo } = useGET(API.FinancialDateTransaction);

  // Watched, not read once via getValues: the rate fields below have to refill
  // when the user changes this voucher's date.
  const selectedTransactionDate = watch(`${rowIndexKey}.transDate`);

  // Rate Type + one rate input per reporting currency, all derived from
  // company setup (hasIATARate, reportingCurrencies) rather than a hardcoded
  // USD/BDT pair. Shared with single voucher - see useVoucherRateFields.js.
  // Batch voucher is create-only, so there is never a saved rateInformation.
  const {
    isRateLoaded,
    rateTypeOptions,
    showRateType,
    rateCurrencies,
    handleRateTypeChange,
    handleRateEdited,
    getHelpingText
  } = useVoucherRateFields({
    watch,
    setValue,
    namePrefix: `${rowIndexKey}.`,
    transDate: selectedTransactionDate,
    activeBranch,
    companyInfo
  });

  // Voucher-wide "Select All (Exclude From Tax)" - a frontend-only
  // convenience toggle for checking/unchecking every row's own Ex. Tax
  // checkbox at once. Backend now derives the tax-exclusion decision purely
  // from each row's own isIgnore (Voucher365.jsx), so this voucher-level
  // isIgnore value is intentionally NEVER sent to the API - see
  // MultiVoucher365.jsx's submit payload, which omits it. The reverse sync
  // (all rows checked -> this box auto-checks) is Voucher365.jsx's
  // rowExcludedFromTax.
  const handleIsIgnore = (ev) => {
    const isChecked = ev?.target?.checked;
    setValue(`${rowIndexKey}.isIgnore`, isChecked);

    // Update all rows immediately using getValues and setValue
    const details = getValues(`${rowIndexKey}.moduleWiseTransactionDetails`);
    if (details?.length > 0) {
      details.forEach((_, rowIndex) => {
        setValue(
          `${rowIndexKey}.moduleWiseTransactionDetails.${rowIndex}.isIgnore`,
          isChecked
        );
      });
    }
  };

  const { hasPermission: hasMultiVoucherExcludePermission } =
    useAccessPermission(AccountingComponentCode.TaxPermission);

  // -------------------- Cheque info (bank-payment vouchers) --------------------
  // Mirrors the single-voucher (Journals/index.jsx) flow, scoped per voucher.
  // The old per-voucher `includeChequeInfo` RHF field is gone - cheque info is
  // a collapsible accordion inside BankChequeSection now and always applies on
  // the bank path, so there is no include/exclude flag for MultiVoucher365.jsx's
  // submit handler to read. That field was never part of the payload itself
  // (the per-voucher object there is an explicit whitelist), so no wire-level
  // key was lost with it.
  const voucherCategoryCodeName = `${rowIndexKey}.voucherCategoryCode`;
  const selectedDocumentType = watch(voucherCategoryCodeName);
  const isBankPath = selectedDocumentType === postingKeyTypesMap.get(3);

  const { data: bankDropOptions } = useGET(API.DROPDOWN_BANK, null, isBankPath);

  const chequeBankId = watch(`${rowIndexKey}.bankId`);
  const branchURL = chequeBankId
    ? `${API.DROPDOWN_BANK_BRANCH}?bankId=${chequeBankId}`
    : `${API.DROPDOWN_BANK_BRANCH}`;
  const { data: branchDropOptions } = useGET(
    branchURL,
    null,
    isBankPath && !!chequeBankId
  );

  const chequeFields = buildChequeFields({
    namePrefix: `${rowIndexKey}.`,
    bankDropOptions,
    branchDropOptions
  });

  const resetChequeFromDataInformation = () => {
    setValue(`${rowIndexKey}.bankId`, '', { shouldDirty: true });
    setValue(`${rowIndexKey}.bankBranchId`, '', { shouldDirty: true });
    setValue(`${rowIndexKey}.bankAccountNo`, '', { shouldDirty: true });
    setValue(`${rowIndexKey}.party`, '', { shouldDirty: true });
    setValue(`${rowIndexKey}.chequeNo`, '', { shouldDirty: true });
    setValue(`${rowIndexKey}.chequeType`, '', { shouldDirty: true });
    setValue(`${rowIndexKey}.passDate`, '', { shouldDirty: true });
    setValue(`${rowIndexKey}.expireDate`, '', { shouldDirty: true });
  };

  const handleVoucherCategoryChange = (data) => {
    setValue(voucherCategoryCodeName, data?.code || '', { shouldDirty: true });
    resetChequeFromDataInformation();
  };

  // Same gate Voucher365.jsx uses to blur/disable its row table until the
  // user has picked a voucher date and type - the cheque section and the
  // "Select All" row-toggle checkbox are both scoped to this voucher's rows,
  // so they must be equally unusable until then.
  const canShowRowActions =
    !!watch(`${rowIndexKey}.transDate`) && !!watch(`${rowIndexKey}.voucherCategoryId`);
  const blurWrapperClass = `${styles['table-container']} ${
    !canShowRowActions ? styles['blur'] : ''
  }`;

  const isExpanded = openKeys?.includes(key);

  return (
    <div className="tiles-card multi-voucher-block p-1">
      <Accordion
        activeKey={openKeys}
        onSelect={(selectedKey) => toggleItem(selectedKey)}>
        <Accordion.Item eventKey={key}>
          <div
            className={`multi-voucher-header d-flex flex-wrap align-items-center justify-content-between gap-2 px-3 py-2 ${
              isExpanded ? 'multi-voucher-header-expanded' : ''
            }`}
            style={{ lineHeight: '0.8' }}>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <strong>Voucher # {voucherIndex + 1}</strong>
              {/* {badges?.map((b, i) => (
                <div
                  className="ps-2 py-1 pe-1 d-flex align-items-center"
                  key={i}
                  style={{
                    backgroundColor: b?.color,
                    color: 'white',
                    borderRadius: '0.625rem'
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeBadge(voucherIndex, i);
                  }}>
                  {b?.text}{' '}
                  <MdClose
                    // size={12}
                    style={{
                      marginLeft: '0.5rem',
                      backgroundColor: '#333',
                      borderRadius: '50%'
                    }}
                  />
                </div>
              ))} */}
            </div>

            <div className="d-flex align-items-center gap-3">
              {hasMultiVoucherExcludePermission && (
                <div
                  className={`d-flex align-items-center gap-2 px-2 py-1 ${blurWrapperClass}`}
                  style={{
                    backgroundColor: 'rgba(255, 193, 7, 0.15)',
                    borderRadius: '0.375rem'
                  }}>
                  <label
                    className="col-form-label fw-bold mb-0"
                    htmlFor={`val-isIgnore-${voucherIndex}`}
                    title="Checks or unchecks every row's own Ex. Tax box below - a shortcut only, not sent to the server on its own.">
                    Exclude Tax
                  </label>
                  <input
                    type="checkbox"
                    className="form-check-input mt-0"
                    id={`val-isIgnore-${voucherIndex}`}
                    name="val-isIgnore"
                    checked={!!watch(`${rowIndexKey}.isIgnore`)}
                    onChange={handleIsIgnore}
                  />
                </div>
              )}

              <AccordionToggleIcon eventKey={key} isExpanded={isExpanded} />
            </div>
          </div>

          <Accordion.Body className="px-2 py-0">
            <div
              id="parent"
              className="d-flex flex-column gap-2 my-2"
              // style={{
              //   border: '1px solid red',
              //   // gridTemplateColumns: `repeat(auto-fit, minmax(600px, 1fr))`
              // }}
            >
              <div
                id="c1"
                className="d-flex flex-wrap gap-2"
                // border: '1px solid red'
              >
                {/*------------- Date -------------*/}
                <div style={{ flex: '1 1 160px', minWidth: '160px' }}>
                  <CommonInputFields
                    label={`Voucher Date`}
                    floatingLabel
                    noBottomMargin
                    errors={errors}
                    control={control}
                    type={'datePicker'}
                    canEdit
                    name={`${rowIndexKey}.transDate`}
                    nestedData
                    weekEnds={
                      !yearInfo?.data?.weekendTransAllowed
                        ? yearInfo?.data?.weekends
                        : ''
                    }
                    holidays={
                      !yearInfo?.data?.holidayTransAllowed
                        ? yearInfo?.data?.holidays
                        : ''
                    }
                    min={fnMinValueDate(yearInfo?.data)}
                    max={fnMaxValueDate(yearInfo?.data?.activeYearToDate)}
                    // onDateSelect={handleDocumentDate}
                    required
                  />
                </div>

                {/*------------- voucher category / type -------------*/}
                <div style={{ flex: '1 1 160px', minWidth: '160px' }}>
                  <CommonInputFields
                    label={`Voucher Type`}
                    floatingLabel
                    noBottomMargin
                    errors={errors}
                    control={control}
                    type={'searchableDropdown'}
                    name={`${rowIndexKey}.voucherCategoryId`}
                    asyncOptionsUrl={`${API.DOCUMENT_TYPES_DD}`}
                    // Defers the DOCUMENT_TYPES_DD fetch until the dropdown is
                    // actually opened (no call on page/accordion mount), and
                    // re-fetches on every subsequent open.
                    isRefresh
                    isClearable
                    nestedData
                    required
                    onChangeHandler={handleVoucherCategoryChange}
                  />
                </div>

                {/*------------- Particular -------------*/}
                <div
                  style={{
                    flex: `0 0 ${particularWidth}px`,
                    minWidth: `${PARTICULAR_MIN_WIDTH}px`,
                    maxWidth: '100%',
                    position: 'relative'
                  }}>
                  <CommonInputFields
                    label={`Particular`}
                    floatingLabel
                    noBottomMargin
                    errors={errors}
                    control={control}
                    type={'htmlTextarea'}
                    rows={1}
                    name={`${rowIndexKey}.genParticular`}
                    placeholder="Enter Particular"
                    style={{ resize: 'none' }}
                    nestedData
                    required
                  />
                  <div
                    role="separator"
                    aria-label="Resize Particular field"
                    aria-orientation="vertical"
                    aria-valuemin={PARTICULAR_MIN_WIDTH}
                    aria-valuemax={PARTICULAR_MAX_WIDTH}
                    aria-valuenow={particularWidth}
                    tabIndex={0}
                    onMouseDown={startResizingParticular}
                    onKeyDown={handleParticularResizeKeyDown}
                    title="Drag to resize"
                    style={{
                      position: 'absolute',
                      top: 0,
                      right: '-0.375rem',
                      width: '0.75rem',
                      height: '100%',
                      cursor: 'col-resize',
                      zIndex: 2
                    }}
                  />
                </div>

                {/*------------- Rate type -------------
                    Only a choice when the company maintains separate IATA
                    rates. Otherwise company setup mirrors the IATA column onto
                    the Bank one, so there is nothing to pick between and
                    useVoucherRateFields.js pins the voucher to Bank. */}
                {showRateType && (
                  <div style={{ flex: '1 1 160px', minWidth: '160px' }}>
                    <CommonInputFields
                      label={`Rate Type`}
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                      type={'searchableDropdown'}
                      name={`${rowIndexKey}.rateType`}
                      options={rateTypeOptions}
                      // Never clearable - a voucher is always Bank or IATA,
                      // never neither.
                      isClearable={false}
                      nestedData
                      required
                      readOnly={!isRateLoaded || !selectedTransactionDate}
                      onChangeHandler={handleRateTypeChange}
                    />
                  </div>
                )}

                {/*------------- One rate per reporting currency -------------
                    Derived from company setup. USD is excluded (every rate is
                    quoted per dollar, so "1 USD = USD" is a fixed 1), and the
                    branch's own currency is in here and editable like the rest. */}
                {rateCurrencies.map((currency) => (
                  <div
                    key={currency?.id}
                    style={{ flex: '1 1 160px', minWidth: '160px' }}>
                    <CommonInputFields
                      label={`1 USD = ${currency?.code ?? ''}`}
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                      type={'text'}
                      placeholder={'Auto-filled'}
                      name={rateFieldName(currency.id, `${rowIndexKey}.`)}
                      onKeyPress={allowOnlyNumber}
                      onChangeCustom={(e) => {
                        handleRateEdited();
                        handleDecimalInputs(e);
                      }}
                      nestedData
                      required
                      disabled={!isRateLoaded}
                      helpingText={getHelpingText(currency)}
                    />
                  </div>
                ))}

                {!!watch(`${rowIndexKey}.isRateModified`) && (
                  <div
                    className="d-flex align-items-center mt-2"
                    style={{ flex: '0 0 auto' }}>
                    <OverlayTrigger
                      overlay={
                        <Tooltip className="custom-tooltip-style">
                          Currency rate modified
                        </Tooltip>
                      }>
                      <BiInfoCircle color="red" size={26} />
                    </OverlayTrigger>
                  </div>
                )}
              </div>

              {/*------------- Cheque info (bank-payment vouchers) -------------*/}
              {selectedDocumentType === postingKeyTypesMap.get(3) && (
                <div className={blurWrapperClass}>
                  <BankChequeSection
                    section={{ fields: chequeFields }}
                    control={control}
                    errors={errors}
                    passDate={watch(`${rowIndexKey}.passDate`)}
                    setValue={setValue}
                  />
                </div>
              )}

              {/*------------- tags -------------*/}
              {/* <div
                id="c2"
                className="d-flex align-items-end justify-content-between">
                <div className="d-flex align-items-center gap-2">
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Tag (max 20)"
                    style={{ maxWidth: '14rem' }}
                    maxLength={20}
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                  />
                  <input
                    className="form-control"
                    type="color"
                    style={{ maxWidth: '4.5rem' }}
                    value={badgeColor}
                    onChange={(e) => setBadgeColor(e.target.value)}
                    title="Set badge color"
                  />
                  <CommonTooltip text="Add" placement="top">
                    <Button
                      variant="outline-success"
                      disabled={badges.length >= 5 || !badgeText?.trim()}
                      onClick={(e) => {
                        e?.preventDefault();
                        addBadge(voucherIndex, badgeText, badgeColor);
                        setBadgeText('');
                      }}>
                      <FaTag size={16} color="var(--success)" />
                    </Button>
                  </CommonTooltip>
                  <small className="text-muted">{badges.length}/5 used</small>
                </div>
              </div> */}
            </div>

            <Voucher365
              control={control}
              errors={errors}
              watch={watch}
              getValues={getValues}
              setValue={setValue}
              currentIndex={voucherIndex}
              activeOverlay={activeOverlay}
              setActiveOverlay={setActiveOverlay}
              trigger={trigger}
              onDeleteVoucher={() => deleteVoucher(voucherIndex)}
              canDeleteVoucher={voucherForms?.length >= 2}
              {...rest}
            />
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
};

export default VoucherAccordionItem;
