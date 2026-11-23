// --- third-party packages ---
import { Fragment } from 'react';
import { MdCheck, MdWarningAmber } from 'react-icons/md';

// --- @reconciliation module ---
import CreatedVoucherNo from '@reconciliation/components/CreatedVoucherNo';

// --- other modules ---
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import { formatAmount } from '../../utils/topUpDisplay';
import {
  AMOUNT_TOLERANCE,
  BUCKET,
  MATCH_ORIGIN,
  toAmount
} from '../../utils/topUpRun';

export const EMPTY = '—';
export const DIVIDER_STYLE = { borderLeft: '2px solid var(--text-main)' };

const EXPLANATION_ROW_STYLE = {
  backgroundColor: 'var(--table-row-muted-bg)',
  color: 'var(--text-muted)'
};
const TEXT_COLUMN = (width) => ({
  width,
  minWidth: width,
  maxWidth: width,
  whiteSpace: 'normal',
  overflowWrap: 'anywhere'
});
const NUMBER_CELL = 'text-end text-nowrap';

const PILL_STYLE = {
  ok: {
    backgroundColor: 'color-mix(in srgb, var(--success) 25%, transparent)',
    color: 'var(--text-main)'
  },
  attention: {
    backgroundColor: 'color-mix(in srgb, var(--warning) 38%, transparent)',
    color: 'var(--text-main)'
  },
  info: {
    backgroundColor: 'color-mix(in srgb, var(--info) 25%, transparent)',
    color: 'var(--text-main)'
  }
};

const BUCKET_TONE = {
  [BUCKET.MATCHED]: 'ok',
  [BUCKET.PREVIOUSLY_MATCHED]: 'ok',
  [BUCKET.SUSPENSE]: 'info',
  [BUCKET.HOLD]: 'info',
  [BUCKET.MISMATCHED]: 'attention',
  [BUCKET.BANK_FINDING]: 'attention',
  [BUCKET.TOPUP_FINDING]: 'attention'
};

const listOf = (value) => (Array.isArray(value) ? value : []);

export const toPairedItem = (row, serial, originNames) => ({
  row,
  serial,
  topUpLines: listOf(row?.topUpLines),
  bankLines: listOf(row?.bankLines),
  vouchers: listOf(row?.vouchers),
  isManual: Number(row?.origin) === MATCH_ORIGIN.MANUAL,
  difference: toAmount(row?.difference),
  origin: originNames.get(String(row?.origin)) ?? '',
  explanation: [
    row?.chargeDiffers &&
      `Charge differs: statement ${formatAmount(row?.bankChargeAmount, EMPTY)} vs top-up ${formatAmount(row?.chargeAmount, EMPTY)}`,
    row?.remark && `Reason: ${row.remark}`
  ].filter(Boolean)
});

const Stack = ({ items, render }) =>
  items.length ? (
    <div className="d-flex flex-column gap-1">
      {items.map((item, index) => (
        <div key={item?.id ?? index}>{render(item)}</div>
      ))}
    </div>
  ) : (
    EMPTY
  );

const Carried = ({ line }) =>
  line?.isCarried ? (
    <span
      className="odoo-badge odoo-badge--info ms-1"
      title="From an earlier reconciliation">
      Earlier
    </span>
  ) : null;

const TopUpPairedRow = ({
  item,
  columnCount,
  bucketLabel,
  voucherTypeNames,
  isSelectable,
  isSelected,
  onToggle,
  actions
}) => {
  const tone = BUCKET_TONE[item.row?.bucket] ?? 'info';
  const hasBothSides = item.topUpLines.length && item.bankLines.length;

  return (
    <Fragment>
      <tr className="align-top" data-testid={`topup-row-${item.row?.id}`}>
        <td>{item.serial}</td>
        {isSelectable && (
          <td>
            <input
              type="checkbox"
              className="form-check-input"
              aria-label="Select row"
              disabled={item.isManual}
              checked={isSelected}
              onChange={(event) => onToggle(item.row, event.target.checked)}
              data-testid="topup-row-select"
            />
          </td>
        )}

        <td style={TEXT_COLUMN('11rem')}>
          <Stack
            items={item.topUpLines}
            render={(line) => (
              <>
                {[line?.agencyCode, line?.agentName]
                  .filter(Boolean)
                  .join(' - ') || EMPTY}
                <Carried line={line} />
              </>
            )}
          />
        </td>
        <td style={TEXT_COLUMN('9rem')}>
          <Stack
            items={item.topUpLines}
            render={(line) => (
              <>
                <div>{line?.adminReference || EMPTY}</div>
                <div className="text-muted fs-12">{line?.depositReference}</div>
              </>
            )}
          />
        </td>
        <td className="text-nowrap">
          <Stack
            items={item.topUpLines}
            render={(line) => formatDateWithTime12H(line?.createdOn) || EMPTY}
          />
        </td>
        <td className={NUMBER_CELL}>
          <Stack
            items={item.topUpLines}
            render={(line) => formatAmount(line?.requestedAmount, EMPTY)}
          />
        </td>
        <td className={NUMBER_CELL}>
          <Stack
            items={item.topUpLines}
            render={(line) => formatAmount(line?.chargeAmount, EMPTY)}
          />
        </td>
        <td className={NUMBER_CELL}>
          <Stack
            items={item.topUpLines}
            render={(line) => formatAmount(line?.topUpAmount, EMPTY)}
          />
        </td>

        <td style={{ ...DIVIDER_STYLE, ...TEXT_COLUMN('9rem') }}>
          <Stack
            items={item.bankLines}
            render={(line) => (
              <>
                {[line?.bankName, line?.bankAccountNo]
                  .filter(Boolean)
                  .join(' · ') || EMPTY}
                <Carried line={line} />
              </>
            )}
          />
        </td>
        <td className="text-nowrap">
          <Stack
            items={item.bankLines}
            render={(line) => dateFormatter(line?.transactionDate) || EMPTY}
          />
        </td>
        <td style={TEXT_COLUMN('9rem')}>
          <Stack
            items={item.bankLines}
            render={(line) => line?.reference || EMPTY}
          />
        </td>
        <td style={TEXT_COLUMN('12rem')}>
          <Stack
            items={item.bankLines}
            render={(line) => line?.description || EMPTY}
          />
        </td>
        <td className={NUMBER_CELL}>
          <Stack
            items={item.bankLines}
            render={(line) => formatAmount(line?.amount, EMPTY)}
          />
        </td>
        <td className={NUMBER_CELL}>
          <Stack
            items={item.bankLines}
            render={(line) => formatAmount(line?.chargeAmount, EMPTY)}
          />
        </td>

        <td
          className={`${NUMBER_CELL} fw-semibold ${Math.abs(item.difference) > AMOUNT_TOLERANCE ? 'text-danger' : ''}`}
          style={DIVIDER_STYLE}
          data-testid="topup-row-difference">
          {hasBothSides ? amountFormatter(item.difference) : EMPTY}
        </td>
        <td className="text-center">
          <span
            className="badge rounded-pill text-wrap"
            style={PILL_STYLE[tone]}>
            {tone === 'ok' && <MdCheck className="me-1" />}
            {item.origin || bucketLabel}
          </span>
          {item.row?.chargeDiffers && (
            <div
              className="mt-1"
              title="The statement charge is not the top-up's charge"
              data-testid="topup-row-charge-differs">
              <MdWarningAmber color="var(--warning)" />{' '}
              <span className="fs-12">Charge</span>
            </div>
          )}
        </td>
        {actions !== undefined && <td className="text-center">{actions}</td>}
      </tr>
      {(item.explanation.length > 0 || item.vouchers.length > 0) && (
        <tr>
          <td
            colSpan={columnCount}
            className="fs-12"
            style={EXPLANATION_ROW_STYLE}>
            ↳{' '}
            {item.vouchers.map((voucher, index) => (
              <span
                key={voucher?.voucherNo ?? index}
                className="me-3 d-inline-flex align-items-center gap-1">
                {voucherTypeNames.get(String(voucher?.voucherType)) ??
                  'Voucher'}
                :
                <CreatedVoucherNo
                  voucherNo={voucher?.voucherNo}
                  showLabel={false}
                />
                <span>
                  {[
                    dateFormatter(voucher?.transDate),
                    formatAmount(voucher?.amount, EMPTY)
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </span>
            ))}
            {item.explanation.join(' · ')}
          </td>
        </tr>
      )}
    </Fragment>
  );
};

export default TopUpPairedRow;
