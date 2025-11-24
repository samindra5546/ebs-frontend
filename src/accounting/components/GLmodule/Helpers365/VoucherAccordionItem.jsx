import { useState } from 'react';
import { Accordion, Button } from 'react-bootstrap';
import { MdClose, MdDelete } from 'react-icons/md';
import { FaTag } from 'react-icons/fa';
import CommonTooltip from '../../common/CommonTooltip';
import Voucher365 from '../Voucher365';
import CommonInputFields from '../../common/CommonInputFields';
import { API } from '../../../api/endpoints';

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
  activeOverlay,
  setActiveOverlay
}) => {
  console.log(errors);
  const [badgeText, setBadgeText] = useState('');
  const [badgeColor, setBadgeColor] = useState('#ee3232');

  const key = voucherIndex?.toString();
  const rowIndexKey = `moduleWiseTransactions.${voucherIndex}`;

  return (
    <div className="tiles-card p-1">
      <Accordion
        activeKey={openKeys}
        onSelect={(selectedKey) => toggleItem(selectedKey)}>
        <Accordion.Item eventKey={key}>
          <Accordion.Header style={{ lineHeight: '0.8' }}>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span>Voucher {voucherIndex + 1}</span>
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

          <Accordion.Body>
            <div
              className="d-flex mb-2 justify-content-between"
              // style={{ border: '1px solid red' }}
            >
              <div
                className="d-flex gap-2 w-50"
                // style={{ border: '1px solid red' }}
              >
                {/* <div style={{ maxWidth: '180px' }}> */}
                <CommonInputFields
                  label={`Document Date`}
                  floatingLabel
                  noBottomMargin
                  errors={errors}
                  control={control}
                  type={'datePicker'}
                  canEdit
                  name={`${rowIndexKey}.transDate`}
                  nestedData
                />
                {/* </div> */}

                <div style={{ minWidth: '160px' }}>
                  <CommonInputFields
                    label={`Document Type`}
                    floatingLabel
                    noBottomMargin
                    errors={errors}
                    control={control}
                    type={'searchableDropdown'}
                    name={`${rowIndexKey}.voucherCategoryId`}
                    asyncOptionsUrl={`${API.DOCUMENT_TYPES_DD}`}
                    isClearable
                    nestedData
                  />
                </div>

                {/* <div style={{ maxWidth: '150px' }}> */}
                <CommonInputFields
                  label={`Budget Amount`}
                  floatingLabel
                  noBottomMargin
                  errors={errors}
                  control={control}
                  type={'text'}
                  disabled={true}
                  name={`${rowIndexKey}.budgetAmount`}
                  style={{ textAlign: 'right' }}
                />
                {/* </div> */}
              </div>

              <div className="d-flex align-items-end">
                <div className="d-flex align-items-center gap-2 me-5">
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
                      variant="outline-primary"
                      disabled={badges.length >= 5 || !badgeText?.trim()}
                      onClick={(e) => {
                        e?.preventDefault();
                        addBadge(voucherIndex, badgeText, badgeColor);
                        setBadgeText('');
                      }}>
                      <FaTag size={16} />
                    </Button>
                  </CommonTooltip>
                  <small className="text-muted">{badges.length}/5 used</small>
                </div>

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
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
};

export default VoucherAccordionItem;

