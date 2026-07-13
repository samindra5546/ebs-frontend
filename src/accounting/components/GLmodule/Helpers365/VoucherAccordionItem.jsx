import { useEffect, useState } from 'react';
import { Accordion, Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { MdClose, MdDelete } from 'react-icons/md';
import { FaTag } from 'react-icons/fa';
import CommonTooltip from '../../common/CommonTooltip';
import Voucher365 from '../Voucher365';
import CommonInputFields from '../../common/CommonInputFields';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import formatDate from '../../../utils/formatDate';
import { getActiveBranch } from '../../../../utilities/localStorage';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '../../../utils/commonFunc';
import { fnMaxValueDate, fnMinValueDate } from './VoucherCommonFunction';
import { BiInfoCircle } from 'react-icons/bi';
import { dateFormatter } from '../../../utilities/acc_dateFormatter';
import useAccessPermission from '../../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../../constants/PermissionComponentCode';
import { useWatch } from 'react-hook-form';

const VoucherAccordionItem = ({
  voucherForms,
  voucherIndex,
  openKeys,
  toggleItem,
  badges,
  addBadge,
  removeBadge,
  deleteVoucher,
  control,
  errors,
  watch,
  getValues,
  setValue,
  clearErrors,
  activeOverlay,
  setActiveOverlay,
  ...rest
}) => {
  const activeBranch = getActiveBranch();
  const isActiveBranchCurrencyBDT =
    activeBranch?.currencyCode?.toLowerCase() === 'bdt';

  const [badgeText, setBadgeText] = useState('');
  const [badgeColor, setBadgeColor] = useState('#ee3232');

  const key = voucherIndex?.toString();
  const rowIndexKey = `moduleWiseTransactions.${voucherIndex}`;

  const { data: yearInfo } = useGET(API.FinancialDateTransaction);

  const selectedTransactionDate = formatDate(
    getValues(rowIndexKey)['transDate']
  );

  const { data: { data: currencyRateData = [] } = {} } = useGET(
    `${API.GetConversionRate}?ConversionDate=${selectedTransactionDate}&currencyId=${activeBranch?.currencyId}`,
    null,
    !!selectedTransactionDate && !!activeBranch?.branchId
  );

  const isRateLoaded = !!currencyRateData?.length > 0;
  const isRateTypeSelected = watch(`${rowIndexKey}.rateType`);

  const handleIsIgnore = (ev) => {
    const isChecked = ev?.target?.checked;
    setValue(`${rowIndexKey}.isIgnore`, isChecked);

    // Update all rows immediately using getValues and setValue                                                                   │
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

  const handleCurrencyCategory = (selected) => {
    if (!isRateLoaded) return;

    const isBank = selected?.name?.toLowerCase() === 'bank';
    const targetKey = isBank ? 'usdToTargetRateBank' : 'usdToTargetRateIATA';

    const branchCurrency = activeBranch?.currencyCode?.toLowerCase();

    let usdToBdtRate;
    let usdToTargetRate;

    for (const rate of currencyRateData || []) {
      const code = rate?.currencyCode?.toLowerCase();

      if (code === 'bdt') {
        usdToBdtRate = rate?.[targetKey];
      }

      if (code === branchCurrency) {
        usdToTargetRate = rate?.[targetKey];
      }

      if (usdToBdtRate && usdToTargetRate) break;
    }

    setValue(`${rowIndexKey}.usdToBDTRate`, usdToBdtRate);
    setValue(`${rowIndexKey}.usdToTargetRate`, usdToTargetRate);

    const bdt = parseFloat(usdToBdtRate);
    const target = parseFloat(usdToTargetRate);

    setValue(
      `${rowIndexKey}.targetToBdt`,
      bdt > 0 && target > 0 ? (bdt / target).toFixed(4) : ''
    );
  };

  const resetCurrencyFields = () => {
    setValue(`${rowIndexKey}.rateType`, null);
    setValue(`${rowIndexKey}.usdToTargetRate`, null);
    setValue(`${rowIndexKey}.usdToBDTRate`, null);
    setValue(`${rowIndexKey}.targetToBdt`, null);
    setValue(`${rowIndexKey}.isRateModified`, false);
  };

  //resetting all currency field on selectedTransactionDate change
  useEffect(() => {
    resetCurrencyFields();
  }, [selectedTransactionDate]);

  const targetRate = useWatch({
    control,
    name: `${rowIndexKey}.usdToTargetRate`
  });
  const bdtRate = useWatch({ control, name: `${rowIndexKey}.usdToBDTRate` });

  //setting usdToBDTRate
  useEffect(() => {
    if (isActiveBranchCurrencyBDT && targetRate > 0) {
      setValue(`${rowIndexKey}.usdToBDTRate`, targetRate);
    }
  }, [targetRate, isActiveBranchCurrencyBDT]);

  //setting targetToBdt
  useEffect(() => {
    if (bdtRate > 0 && targetRate > 0) {
      const calculated = (bdtRate / targetRate).toFixed(4);
      setValue(`${rowIndexKey}.targetToBdt`, calculated);
    } else setValue(`${rowIndexKey}.targetToBdt`, null);
  }, [targetRate, bdtRate]);

  const getHelpingText = (field) => {
    if (!isRateLoaded) return;

    const isBDTField = field === 'usdToBDTRate';

    let foundObj;

    if (isBDTField) {
      foundObj = currencyRateData?.find(
        (item) => item?.currencyCode?.toLowerCase() === 'bdt'
      );
    } else {
      foundObj = currencyRateData?.find(
        (item) => item?.currencyCode?.toLowerCase() !== 'bdt'
      );

      if (!foundObj) {
        foundObj = currencyRateData?.find(
          (item) => item?.currencyCode?.toLowerCase() === 'bdt'
        );
      }
    }

    return foundObj?.isFallbackRate
      ? `Available rate from ${dateFormatter(foundObj?.conversionDate)}`
      : null;
  };

  const { hasPermission: hasMultiVoucherExcludePermission } =
    useAccessPermission(AccountingComponentCode.TaxPermission);

  return (
    <div className="tiles-card p-1">
      <Accordion
        activeKey={openKeys}
        onSelect={(selectedKey) => toggleItem(selectedKey)}>
        <Accordion.Item eventKey={key}>
          <Accordion.Header style={{ lineHeight: '0.8' }}>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <strong>Voucher # {voucherIndex + 1}</strong>
              {badges?.map((b, i) => (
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
              ))}
            </div>
          </Accordion.Header>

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
                className="d-grid gap-2"
                style={{
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))'
                  // border: '1px solid red'
                }}>
                {/*------------- Date -------------*/}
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

                {/*------------- voucher category / type -------------*/}
                <CommonInputFields
                  label={`Voucher Type`}
                  floatingLabel
                  noBottomMargin
                  errors={errors}
                  control={control}
                  type={'searchableDropdown'}
                  name={`${rowIndexKey}.voucherCategoryId`}
                  asyncOptionsUrl={`${API.DOCUMENT_TYPES_DD}`}
                  isClearable
                  nestedData
                  required
                />

                {/*------------- Narration -------------*/}
                <CommonInputFields
                  label={`Narration`}
                  floatingLabel
                  noBottomMargin
                  errors={errors}
                  control={control}
                  type={'htmlTextarea'}
                  rows={1}
                  name={`${rowIndexKey}.genParticular`}
                  placeholder="Enter Narration"
                  nestedData
                  required
                />

                {/*------------- Rate type -------------*/}
                <CommonInputFields
                  label={`Rate Type`}
                  floatingLabel
                  noBottomMargin
                  errors={errors}
                  control={control}
                  type={'searchableDropdown'}
                  name={`${rowIndexKey}.rateType`}
                  asyncOptionsUrl={`${API.GetDropdownForRateTypes}`}
                  isClearable
                  nestedData
                  required
                  readOnly={!isRateLoaded || !selectedTransactionDate}
                  onChangeHandler={handleCurrencyCategory}
                />

                {/*------------- 1 USD = Target -------------*/}
                <CommonInputFields
                  label={`1 USD = ${activeBranch?.currencyCode}`}
                  floatingLabel
                  noBottomMargin
                  errors={errors}
                  control={control}
                  type={'text'}
                  placeholder={'Auto-filled'}
                  name={`${rowIndexKey}.usdToTargetRate`}
                  onKeyPress={allowOnlyNumber}
                  onChangeCustom={(e) => {
                    setValue(`${rowIndexKey}.isRateModified`, true);
                    handleDecimalInputs(e);
                  }}
                  nestedData
                  required
                  disabled={!isRateTypeSelected}
                  helpingText={getHelpingText('usdToTargetRate')}
                />

                {/*------------- 1 USD = BDT -------------*/}
                {!isActiveBranchCurrencyBDT && (
                  <CommonInputFields
                    label={`1 USD = BDT`}
                    floatingLabel
                    noBottomMargin
                    errors={errors}
                    control={control}
                    type={'text'}
                    placeholder={'Auto-filled'}
                    name={`${rowIndexKey}.usdToBDTRate`}
                    onKeyPress={allowOnlyNumber}
                    onChangeCustom={(e) => {
                      setValue(`${rowIndexKey}.isRateModified`, true);
                      handleDecimalInputs(e);
                    }}
                    nestedData
                    required
                    disabled={!isRateTypeSelected}
                    helpingText={getHelpingText('usdToBDTRate')}
                  />
                )}

                {/*------------- 1 Target = BDT -------------*/}
                {!isActiveBranchCurrencyBDT && (
                  <CommonInputFields
                    label={`1 ${activeBranch?.currencyCode} = BDT`}
                    floatingLabel
                    noBottomMargin
                    errors={errors}
                    control={control}
                    type={'text'}
                    placeholder={'Auto-filled'}
                    name={`${rowIndexKey}.targetToBdt`}
                    nestedData
                    required
                    disabled
                  />
                )}

                {!!watch(`${rowIndexKey}.isRateModified`) && (
                  <div className="d-flex align-items-center mt-2">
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

              <div
                id="c2"
                className="d-flex align-items-end justify-content-between">
                {/*------------- tags -------------*/}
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

                {/*------------- Voucher Delete -------------*/}
                <div className="ms-5">
                  <CommonTooltip text="Delete" placement="top" show>
                    <Button
                      type="button"
                      className="px-1 py-0"
                      variant="outline-danger"
                      disabled={voucherForms?.length < 2}
                      onClick={() => deleteVoucher(voucherIndex)}>
                      <MdDelete size={28} />
                    </Button>
                  </CommonTooltip>
                </div>
              </div>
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
              {...rest}
            />

            {hasMultiVoucherExcludePermission && (
              <div className="d-flex align-items-center justify-content-end my-2">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="val-isIgnore"
                  name="val-isIgnore"
                  checked={watch(`${rowIndexKey}.isIgnore`)}
                  onChange={handleIsIgnore}
                />
                <label
                  className="col-form-label px-3 fw-bold"
                  htmlFor="val-isIgnore">
                  Exclude From Tax Accounting
                </label>
              </div>
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
};

export default VoucherAccordionItem;
