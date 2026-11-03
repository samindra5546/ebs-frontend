// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { Accordion, Button, Spinner } from 'react-bootstrap';
import {
  BsArrowLeft,
  BsBoxSeam,
  BsBoxes,
  BsCalculator,
  BsCalendar3,
  BsCardList,
  BsCart3,
  BsCashCoin,
  BsClockHistory,
  BsEye,
  BsFileEarmarkText,
  BsJournalText,
  BsLayers,
  BsTag,
  BsUpcScan
} from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import SectionCard from '@assetManagement/components/SectionCard';
import useGET from '@assetManagement/hooks/use-get.hook';
import ASSET_STATUS_OPTIONS from '@assetManagement/Utils/asset_status';
import ASSET_TYPE_OPTIONS from '@assetManagement/Utils/asset_type';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import { nameWithCode } from '../AssetDisposal/AssetDisposal.config';
import {
  formatAmountOrDash,
  toAmountOrNull
} from '../AssetRevaluation/AssetRevaluation.config';
import AssetBarcodeModal from './components/AssetBarcodeModal';

const ASSET_INFO_KEY = 'asset-info';

const hasValue = (value) => value === 0 || Boolean(value);

const optionLabel = (options, value) =>
  options.find((option) => String(option.value) === String(value))?.label ??
  value;

const dateOrDash = (value) => (value ? formatDate(value) : '-');

const PropRow = ({ label, value, isAmount = false }) => (
  <div className="row py-2 border-bottom align-items-center mx-0">
    <div className="col-5 ps-0 text-muted">{label}</div>
    <div
      className={`col-7 pe-0 fw-semibold text-break ${isAmount ? 'text-end' : ''}`}>
      {isAmount ? formatAmountOrDash(value) : hasValue(value) ? value : '-'}
    </div>
  </div>
);

const CLAMP_LINES = 3;
const CLAMP_MIN_LENGTH = 150;

const LongTextValue = ({ text, title }) => {
  const [showModal, setShowModal] = useState(false);
  if (!hasValue(text)) return '-';
  const content = String(text);
  const isLong =
    content.length > CLAMP_MIN_LENGTH ||
    content.split('\n').length > CLAMP_LINES;
  if (!isLong) return <div style={{ whiteSpace: 'pre-line' }}>{text}</div>;
  return (
    <div className="d-flex align-items-start gap-2">
      <div
        className="flex-grow-1"
        style={{
          minWidth: 0,
          whiteSpace: 'pre-line',
          display: '-webkit-box',
          WebkitLineClamp: CLAMP_LINES,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>
        {text}
      </div>
      <Button
        variant="primary"
        size="sm"
        className="flex-shrink-0"
        title={`View ${title}`}
        aria-label={`View full ${title}`}
        onClick={() => setShowModal(true)}>
        <BsEye size={14} />
      </Button>
      <CommonModal
        show={showModal}
        onClose={() => setShowModal(false)}
        title={title}
        size="lg"
        showCloseButton
        closeOnEscape>
        <div
          className="text-break pe-2"
          style={{
            whiteSpace: 'pre-line',
            minHeight: '12rem',
            maxHeight: '60vh',
            overflowY: 'auto',
            overflowX: 'hidden'
          }}>
          {text}
        </div>
      </CommonModal>
    </div>
  );
};

const HeaderMeta = ({ icon, label, value }) => (
  <div className="d-flex align-items-center gap-2">
    <span className="text-muted">{icon}</span>
    <div>
      <div className="text-muted small">{label}</div>
      <div className="fw-semibold">{hasValue(value) ? value : '-'}</div>
    </div>
  </div>
);

const amountColumn = (label, key) => ({
  label,
  key,
  className: 'text-end',
  render: (value) => formatAmountOrDash(value)
});

const unitHeadings = [
  { label: 'Unit Code', key: 'unitCode' },
  { label: 'Serial / Model No', key: 'serialOrModelNo' },
  { label: 'Location', key: 'location' },
  amountColumn('Unit Cost', 'unitCost'),
  amountColumn('Installation Cost', 'installationCost'),
  amountColumn('Carrying Cost', 'carryingCost'),
  amountColumn('Other Cost', 'otherCost'),
  amountColumn('Revaluation', 'revaluationAmount'),
  amountColumn('Total Cost', 'totalCost'),
  amountColumn('Salvage Value', 'salvageValue'),
  amountColumn('Accumulated Depreciation', 'accumulatedDepreciation'),
  {
    label: 'Status',
    key: 'currentStatus',
    render: (value) => optionLabel(ASSET_STATUS_OPTIONS, value)
  },
  { label: 'Remarks', key: 'remarks' }
];

const AssetRegistrationDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;
  const [showBarcodes, setShowBarcodes] = useState(false);

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.assetRegistration;

  const { data: assetRes, isLoading } = useGET(
    `${API.ASSET_REGISTRATION_GET}/${id}`,
    null,
    Boolean(id)
  );
  const INFO = useMemo(
    () => ({ ...rowInfo, ...(assetRes?.data ?? {}) }),
    [rowInfo, assetRes]
  );
  const units = INFO.units ?? [];

  const assetTypeName = optionLabel(ASSET_TYPE_OPTIONS, INFO.assetType);
  const assetGroup = nameWithCode(INFO.assetGroupName, INFO.assetGroupCode);
  const voucherNo = INFO.voucherDocumentNumber || INFO.transactionMasterNo;
  const hasRevaluation = Boolean(toAmountOrNull(INFO.totalRevaluationAmount));

  const costGlRows = [
    {
      label: 'Installation Cost GL',
      value: nameWithCode(INFO.installationGlName, INFO.installationGlNo)
    },
    {
      label: 'Carrying Cost GL',
      value: nameWithCode(INFO.carryingGlName, INFO.carryingGlNo)
    },
    {
      label: 'Other Cost GL',
      value: nameWithCode(INFO.otherCostGlName, INFO.otherCostGlNo)
    }
  ];

  const renderBody = () => {
    if (!id) {
      return (
        <div className="text-center text-muted py-5">
          No asset selected. Go back to the list and choose one.
        </div>
      );
    }
    if (isLoading) {
      return (
        <div className="d-flex justify-content-center py-5">
          <Spinner animation="border" size="sm" />
        </div>
      );
    }

    return (
      <>
        <div
          className="rounded border p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-3"
          style={{ background: 'var(--table-row-muted-bg)' }}>
          <div className="d-flex align-items-center gap-3">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded flex-shrink-0"
              style={{
                width: '3rem',
                height: '3rem',
                background: 'var(--primary)',
                color: 'var(--on-primary)'
              }}>
              <BsBoxSeam size={22} />
            </span>
            <div>
              <h4 className="mb-0">{INFO.assetName || '-'}</h4>
              <div className="text-muted">{INFO.assetCode || '-'}</div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-4">
            <HeaderMeta
              icon={<BsBoxes />}
              label="Total Units"
              value={units.length}
            />
            <HeaderMeta
              icon={<BsTag />}
              label="Asset Type"
              value={assetTypeName}
            />
            <HeaderMeta
              icon={<BsLayers />}
              label="Asset Group"
              value={assetGroup}
            />
            <HeaderMeta
              icon={<BsCalendar3 />}
              label="Date of Acquisition"
              value={dateOrDash(INFO.dateOfAcquisition)}
            />
            <HeaderMeta
              icon={<BsFileEarmarkText />}
              label="Voucher No"
              value={voucherNo}
            />
          </div>
        </div>

        {units.length > 0 && (
          <div className="mb-3">
            <SectionCard
              icon={<BsLayers size={18} />}
              title="Units"
              subtitle="Cost breakdown of every unit registered under this asset"
              className=""
              actions={
                <button
                  type="button"
                  className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                  data-testid="asset-barcode-open"
                  onClick={() => setShowBarcodes(true)}>
                  <BsUpcScan size={16} /> Print Barcodes
                </button>
              }>
              <CommonTable
                headings={unitHeadings}
                data={units}
                isLoading={false}
                page={1}
                size={units.length}
                disablePagination
              />
            </SectionCard>
          </div>
        )}

        {/* Everyday use is the Units table above; the rest is reference
            material, so it starts folded away (open when there are no units,
            since there is nothing else on the page then). */}
        <Accordion
          defaultActiveKey={units.length > 0 ? null : ASSET_INFO_KEY}
          className="mb-3"
          data-testid="asset-info-accordion">
          <Accordion.Item eventKey={ASSET_INFO_KEY}>
            <Accordion.Header>
              <span className="d-flex align-items-center gap-2">
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded flex-shrink-0"
                  style={{
                    width: '2.25rem',
                    height: '2.25rem',
                    background: 'var(--primary)',
                    color: 'var(--on-primary)'
                  }}>
                  <BsCardList size={18} />
                </span>
                <span>
                  <span className="d-block h5 mb-0">Asset Information</span>
                  <small className="text-muted">
                    Basic, financial, purchase, depreciation, cost and GL
                    details
                  </small>
                </span>
              </span>
            </Accordion.Header>
            <Accordion.Body>
              <div className="row">
                <div className="col-lg-6 mb-3">
                  <SectionCard
                    icon={<BsBoxSeam size={18} />}
                    title="Basic Info"
                    subtitle="Identity of the asset and its group">
                    <PropRow label="Asset Name" value={INFO.assetName} />
                    <PropRow label="Asset Type" value={assetTypeName} />
                    <PropRow label="Asset Group" value={assetGroup} />
                    <PropRow label="Asset Code" value={INFO.assetCode} />
                    <PropRow
                      label="Number of Asset"
                      value={INFO.numberOfAsset}
                    />
                    <PropRow
                      label="Asset Serial No / Model No"
                      value={INFO.serialOrModelNo}
                    />
                    <PropRow label="Model" value={INFO.model} />
                    <PropRow label="Brand" value={INFO.brand} />
                    <PropRow
                      label="Specification"
                      value={
                        <LongTextValue
                          text={INFO.specification}
                          title="Specification"
                        />
                      }
                    />
                    <PropRow
                      label="Remarks"
                      value={
                        <LongTextValue text={INFO.remarks} title="Remarks" />
                      }
                    />
                    <PropRow
                      label="Asset GL Name & Code"
                      value={INFO.glNameAndCode}
                    />
                  </SectionCard>
                </div>

                <div className="col-lg-6 mb-3 d-flex flex-column gap-3">
                  <SectionCard
                    icon={<BsCashCoin size={18} />}
                    title="Financial Info"
                    subtitle="Purchase cost and tax deductions"
                    className="">
                    <PropRow
                      label="Cost Price per Unit"
                      value={INFO.costPricePerUnit}
                      isAmount
                    />
                    <PropRow
                      label="Cost of Purchase"
                      value={INFO.costOfPurchase}
                      isAmount
                    />
                    <PropRow label="TDS" value={INFO.tds} isAmount />
                    <PropRow label="VDS" value={INFO.vds} isAmount />
                    <PropRow
                      label="Date of Acquisition"
                      value={dateOrDash(INFO.dateOfAcquisition)}
                    />
                  </SectionCard>

                  <SectionCard
                    icon={<BsCart3 size={18} />}
                    title="Purchase Info"
                    subtitle="Supplier and purchase reference"
                    className="flex-grow-1">
                    <PropRow
                      label="Supplier"
                      value={nameWithCode(INFO.supplierName, INFO.supplierCode)}
                    />
                    <PropRow
                      label="Purchase Order No / Invoice No"
                      value={INFO.purchaseOrderOrInvoiceNo}
                    />
                    <PropRow
                      label="Purchase Date"
                      value={dateOrDash(INFO.purchaseDate)}
                    />
                    <PropRow
                      label="Warranty Expiry Date"
                      value={dateOrDash(INFO.warrantyExpiryDate)}
                    />
                  </SectionCard>
                </div>
              </div>

              <div className="row">
                <div className="col-lg-6 mb-3">
                  <SectionCard
                    icon={<BsCalculator size={18} />}
                    title="Depreciation"
                    subtitle="Method comes from the asset group">
                    <PropRow
                      label="Depreciation Method"
                      value={INFO.depreciationMethodName}
                    />
                    <PropRow
                      label="Depreciation Start Date"
                      value={dateOrDash(INFO.depreciationStartDate)}
                    />
                    <PropRow label="Useful Life" value={INFO.usefulLife} />
                    <PropRow
                      label="Depreciation Rate (in %)"
                      value={
                        hasValue(toAmountOrNull(INFO.depreciationRate))
                          ? `${Number(INFO.depreciationRate)}%`
                          : ''
                      }
                    />
                    <PropRow
                      label="Salvage Value / Per Asset"
                      value={INFO.salvageValue}
                      isAmount
                    />
                  </SectionCard>
                </div>

                <div className="col-lg-6 mb-3">
                  <SectionCard
                    icon={<BsJournalText size={18} />}
                    title="Cost Summary"
                    subtitle="Purchase cost plus every later adjustment">
                    <PropRow
                      label="Cost of Purchase"
                      value={INFO.costOfPurchase}
                      isAmount
                    />
                    <PropRow
                      label="Installation Cost"
                      value={INFO.totalInstallationCost}
                      isAmount
                    />
                    <PropRow
                      label="Carrying Cost"
                      value={INFO.totalCarryingCost}
                      isAmount
                    />
                    <PropRow
                      label="Other Cost"
                      value={INFO.totalOtherCost}
                      isAmount
                    />
                    {hasRevaluation && (
                      <PropRow
                        label="Revaluation"
                        value={INFO.totalRevaluationAmount}
                        isAmount
                      />
                    )}
                    <div className="row py-2 align-items-center mx-0">
                      <div className="col-5 ps-0 fw-bold">Total Cost</div>
                      <div className="col-7 pe-0 fw-bold text-end">
                        {formatAmountOrDash(INFO.totalCost)}
                      </div>
                    </div>
                  </SectionCard>
                </div>
              </div>

              <div>
                <SectionCard
                  icon={<BsFileEarmarkText size={18} />}
                  title="Cost GLs & Posting"
                  subtitle="Where the additional costs were booked"
                  className="">
                  <div className="row">
                    {costGlRows.map(({ label, value }) => (
                      <div className="col-lg-6" key={label}>
                        <PropRow label={label} value={value} />
                      </div>
                    ))}
                    <div className="col-lg-6">
                      <PropRow label="Voucher Number" value={voucherNo} />
                    </div>
                    {INFO.otherCostVoucherDocumentNumber && (
                      <div className="col-lg-6">
                        <PropRow
                          label="Other Cost Voucher Number"
                          value={INFO.otherCostVoucherDocumentNumber}
                        />
                      </div>
                    )}
                  </div>
                </SectionCard>
              </div>
            </Accordion.Body>
          </Accordion.Item>
        </Accordion>

        <AssetBarcodeModal
          show={showBarcodes}
          onClose={() => setShowBarcodes(false)}
          asset={INFO}
          units={units}
        />
      </>
    );
  };

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[VIEW]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">Asset Registration Details</h4>
              <div className="d-flex gap-2">
                {id && (
                  <button
                    type="button"
                    className="btn btn-info btn-sm d-inline-flex align-items-center gap-2"
                    onClick={() =>
                      navigate('/asset-registration/other-cost-history', {
                        state: { data: rowInfo }
                      })
                    }>
                    <BsClockHistory size={16} /> Cost History
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                  onClick={() => navigate(-1)}>
                  <BsArrowLeft size={18} /> Back to List
                </button>
              </div>
            </div>

            <div className="card-body">{renderBody()}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssetRegistrationDetails;
