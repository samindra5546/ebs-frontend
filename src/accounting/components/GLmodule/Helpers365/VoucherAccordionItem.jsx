import { useEffect, useState } from 'react';
import { Accordion, Button } from 'react-bootstrap';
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
  setActiveOverlay
}) => {
  const branch = getActiveBranch();

  const [badgeText, setBadgeText] = useState('');
  const [badgeColor, setBadgeColor] = useState('#ee3232');

  const key = voucherIndex?.toString();
  const rowIndexKey = `moduleWiseTransactions.${voucherIndex}`;

  const { data: yearInfo } = useGET(API.FinancialDateTransaction);

  const fnMinValueDate = (transactionData = {}) => {
    const { backdateTransAllowed, activeYearFromDate } = transactionData;

    if (backdateTransAllowed) {
      return new Date(activeYearFromDate);
    } else if (activeYearFromDate) {
      return new Date(activeYearFromDate);
    } else {
      return new Date();
    }
  };

  const conversionRate = formatDate(getValues(rowIndexKey)['transDate']);
  const { data: currencyRateData, isLoading: IsLoading } = useGET(
    `${API.GetConversionRate}?ConversionDate=${conversionRate}&branchId=${branch?.branchId}&IsBranchFiltered=true`,
    null,
    !!conversionRate && !!branch?.branchId
  );
  const currentBranchRate = currencyRateData?.data[0];

  const handleDocumentDate = (date) => {
    if (!date) {
      // setValue(`${rowIndexKey}.currencyCode`, '');
      setValue(`${rowIndexKey}.toUSD`, '');
      setValue(`${rowIndexKey}.toBDT`, '');
    }
    clearErrors([`${rowIndexKey}.toUSD`, `${rowIndexKey}.toBDT`]);
  };

  useEffect(() => {
    if (currentBranchRate?.currencyCode) {
      // setValue(`${rowIndexKey}.currencyCode`, currentBranchRate?.currencyCode);
      setValue(`${rowIndexKey}.toUSD`, currentBranchRate?.toUSD);
      setValue(`${rowIndexKey}.toBDT`, currentBranchRate?.toBDT);
      clearErrors([`${rowIndexKey}.toUSD`, `${rowIndexKey}.toBDT`]);
    }
  }, [currentBranchRate]);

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
                  max={new Date()}
                  onDateSelect={handleDocumentDate}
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

                {/*------------- Base Currency -------------*/}
                <CommonInputFields
                  label={`Branch Currency`}
                  floatingLabel
                  noBottomMargin
                  errors={errors}
                  control={control}
                  type={'text'}
                  placeholder={'Auto-filled'}
                  name={`${rowIndexKey}.currencyCode`}
                  disabled
                  required
                />

                {/*------------- 1 Base Currency = USD -------------*/}
                <CommonInputFields
                  label={`1 ${branch?.currencyCode} = USD`}
                  floatingLabel
                  noBottomMargin
                  errors={errors}
                  control={control}
                  type={'text'}
                  placeholder={'Auto-filled'}
                  name={`${rowIndexKey}.toUSD`}
                  onKeyPress={allowOnlyNumber}
                  onChangeCustom={handleDecimalInputs}
                  nestedData
                  required
                />

                {/*------------- 1 Base Currency = BDT -------------*/}
                <CommonInputFields
                  label={`1 ${branch?.currencyCode} = BDT`}
                  floatingLabel
                  noBottomMargin
                  errors={errors}
                  control={control}
                  type={'text'}
                  placeholder={'Auto-filled'}
                  name={`${rowIndexKey}.toBDT`}
                  onKeyPress={allowOnlyNumber}
                  onChangeCustom={handleDecimalInputs}
                  nestedData
                  required
                />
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
            />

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
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
};

export default VoucherAccordionItem;

