// --- @accounting module ---
import amountFormatter, { escapeHtml } from '@accounting/utils/other-text';

// --- @purchaseInventory module ---
import { toNumber } from '@purchaseInventory/Utils/documentFormHelpers';

// `selectionMode` the Add / Update body takes.
export const SELECTION_MODE = { VENDOR: 1, PRODUCT: 2 };

const dash = '—';

const hasText = (value) =>
  value !== null && value !== undefined && String(value).trim() !== '';

// "10" -> "10 days"; anything the vendor typed as words is shown untouched.
const withDays = (value) =>
  !hasText(value)
    ? dash
    : /^\d+(\.\d+)?$/.test(String(value).trim())
      ? `${value} days`
      : value;

const withPercent = (name, percent) => {
  if (!hasText(name)) return dash;
  return toNumber(percent) > 0 ? `${name} (${toNumber(percent)}%)` : name;
};

/**
 * The Terms & Conditions rows, one per row of the grid; `value(vendor)` is what
 * a vendor's cell shows. Fields are the GetComparison vendor's.
 */
export const getTermRows = (currencyCode) => [
  { label: 'Brand', value: (v) => (hasText(v.brand) ? v.brand : dash) },
  {
    label: 'Country of Origin',
    value: (v) => (hasText(v.countryOfOrigin) ? v.countryOfOrigin : dash)
  },
  {
    label: 'Technical Specifications',
    value: (v) =>
      hasText(v.technicalSpecification) ? v.technicalSpecification : dash
  },
  {
    label: 'Warranty / Guarantee',
    value: (v) => (hasText(v.guaranteeWarranty) ? v.guaranteeWarranty : dash)
  },
  { label: 'Delivery Lead Time', value: (v) => withDays(v.deliveryDays) },
  {
    label: 'Delivery Charge',
    value: (v) => {
      if (toNumber(v.deliveryCharge) > 0)
        return `${currencyCode} ${amountFormatter(toNumber(v.deliveryCharge))}`;
      return hasText(v.deliveryChargeStatusName)
        ? v.deliveryChargeStatusName
        : dash;
    }
  },
  { label: 'VAT', value: (v) => withPercent(v.vatStatusName, v.vatPercent) },
  { label: 'AIT', value: (v) => withPercent(v.aitStatusName, v.aitPercent) },
  {
    label: 'Payment Mode',
    value: (v) => (hasText(v.paymentModeName) ? v.paymentModeName : dash)
  },
  {
    label: 'Payment Terms',
    value: (v) => (hasText(v.paymentTerm) ? v.paymentTerm : dash)
  },
  { label: 'Quotation Validity', value: (v) => withDays(v.offerValidity) }
];

/** A line's usable offer from one vendor (not removed), or undefined. */
export const findOffer = (line, supplierId) =>
  (line?.offers ?? []).find(
    (offer) => offer.supplierId === supplierId && !offer.isRemoved
  );

/** Only a vendor who submitted can win. */
export const isVendorSelectable = (vendor) => Boolean(vendor?.isSubmitted);

/**
 * A vendor can take the whole order only when it submitted AND has a usable
 * offer on every line.
 */
export const canAwardWholeOrder = (vendor, lines) =>
  isVendorSelectable(vendor) &&
  (lines ?? []).length > 0 &&
  lines.every((line) => Boolean(findOffer(line, vendor.supplierId)));

/** Selection = { [rfqItemId]: offer } - one offer per awarded line. */
export const selectWholeOrder = (vendor, lines) =>
  Object.fromEntries(
    lines.map((line) => [line.rfqItemId, findOffer(line, vendor.supplierId)])
  );

/** Each line to its lowest offer from a vendor that submitted. */
export const pickLowestPerLine = (lines, vendors) => {
  const selectable = new Set(
    vendors.filter(isVendorSelectable).map((v) => v.supplierId)
  );
  const picked = {};
  lines.forEach((line) => {
    const offer = (line.offers ?? []).find(
      (o) => o.isLowest && !o.isRemoved && selectable.has(o.supplierId)
    );
    if (offer) picked[line.rfqItemId] = offer;
  });
  return picked;
};

/** L1, L2, ... by total amount, submitted vendors only. */
export const rankVendors = (vendors) => {
  const ranks = {};
  vendors
    .filter(isVendorSelectable)
    .sort((a, b) => toNumber(a.totalAmount) - toNumber(b.totalAmount))
    .forEach((vendor, index) => {
      ranks[vendor.supplierId] = index + 1;
    });
  return ranks;
};

/** Summary under the grid: items, distinct vendors, and the awarded total. */
export const summariseSelection = (selection) => {
  const offers = Object.values(selection);
  return {
    items: offers.length,
    vendors: new Set(offers.map((offer) => offer.supplierId)).size,
    total: offers.reduce((sum, offer) => sum + toNumber(offer.amount), 0)
  };
};

/** Body of ComparativeStatement/Add (rfqId) and /Update (id). */
export const buildComparativeStatementPayload = ({
  info,
  selectionMode,
  selection,
  recommendation,
  submit
}) => ({
  selectionMode,
  recommendation: recommendation?.trim() ?? '',
  items: info.lines
    .filter((line) => selection[line.rfqItemId])
    .map((line) => ({
      quotationItemId: selection[line.rfqItemId].quotationItemId,
      quantity: toNumber(selection[line.rfqItemId].quantity),
      remarks: line.remarks ?? ''
    })),
  submit,
  ...(info.existingCsId ? { id: info.existingCsId } : { rfqId: info.rfqId })
});

// Print: the iframe gets no app CSS, so the sheet is plain markup + this style.
export const PRINT_PAGE_STYLE = `
  @page { size: A4 landscape; margin: 10mm; }
  body { font-family: Arial, sans-serif; font-size: 10pt; color: #000; }
  h2 { margin: 0 0 4px; font-size: 14pt; }
  .meta { margin-bottom: 8px; font-size: 9pt; }
  table { border-collapse: collapse; width: 100%; margin-bottom: 10px; }
  th, td { border: 1px solid #555; padding: 3px 5px; font-size: 9pt; }
  th { background: #e5e5e5; }
  .num { text-align: right; }
  .ctr { text-align: center; }
  .win { background: #d6efd8; font-weight: bold; }
  .sec { background: #f0f0f0; font-weight: bold; text-align: left; }
`;

/** Printable markup of the grid as it stands, with the awarded cells marked. */
export const buildPrintHtml = ({
  info,
  vendors,
  ranks,
  selection,
  recommendation,
  csNo,
  prNo
}) => {
  const e = escapeHtml;
  const cur = info.currencyCode;
  const vendorHead = vendors
    .map(
      (v) =>
        `<th colspan="3">${e(v.supplierName)}<br/>${e(v.quotationNo)}${
          ranks[v.supplierId]
            ? ` · L${ranks[v.supplierId]}`
            : ' · not submitted'
        }</th>`
    )
    .join('');
  const subHead = vendors
    .map(() => '<th>Qty</th><th>Rate</th><th>Amount</th>')
    .join('');

  const lineRows = info.lines
    .map((line) => {
      const cells = vendors
        .map((v) => {
          const offer = findOffer(line, v.supplierId);
          if (!offer)
            return '<td class="ctr">-</td><td class="ctr">-</td><td class="ctr">-</td>';
          const won =
            selection[line.rfqItemId]?.quotationItemId ===
            offer.quotationItemId;
          return `<td class="num">${e(amountFormatter(toNumber(offer.quantity)))}</td><td class="num">${e(
            amountFormatter(toNumber(offer.unitPrice))
          )}</td><td class="num${won ? ' win' : ''}">${e(amountFormatter(toNumber(offer.amount)))}</td>`;
        })
        .join('');
      return `<tr><td class="ctr">${e(line.slNo)}</td><td>${e(line.productName)}</td><td class="ctr">${e(
        line.uomName
      )}</td>${cells}</tr>`;
    })
    .join('');

  const totalRow = vendors
    .map(
      (v) =>
        `<td class="ctr">${e(cur)}</td><td class="num" colspan="2"><b>${e(
          amountFormatter(toNumber(v.totalAmount))
        )}</b></td>`
    )
    .join('');

  const termRows = getTermRows(cur)
    .map(
      (row) =>
        `<tr><td colspan="3">${e(row.label)}</td>${vendors
          .map((v) => `<td class="ctr" colspan="3">${e(row.value(v))}</td>`)
          .join('')}</tr>`
    )
    .join('');

  const summary = summariseSelection(selection);

  return `<div>
    <h2>Purchase Comparison Statement</h2>
    <div class="meta">CS: ${e(csNo)} &nbsp; RFQ: ${e(info.rfqNo)} &nbsp; PR: ${e(prNo)} &nbsp; Subject: ${e(
      info.rfqSubject
    )}</div>
    <table>
      <thead>
        <tr><th rowspan="2">S#</th><th rowspan="2">Product</th><th rowspan="2">UOM</th>${vendorHead}</tr>
        <tr>${subHead}</tr>
      </thead>
      <tbody>
        ${lineRows}
        <tr><td colspan="3" class="ctr"><b>Total</b></td>${totalRow}</tr>
        <tr><td class="sec" colspan="${3 + vendors.length * 3}">Terms &amp; Conditions</td></tr>
        ${termRows}
      </tbody>
    </table>
    <div class="meta">Selected: ${summary.items} / ${info.lines.length} items · ${summary.vendors} vendor(s) · Total ${e(
      cur
    )} ${e(amountFormatter(summary.total))}</div>
    <div><b>Recommendation:</b> ${e(recommendation || '-')}</div>
  </div>`;
};

/**
 * The View page's comparison: one row per RFQ line, with the offer each vendor
 * quoted and whether that offer is the awarded one (`items[]` of Get/{id}).
 */
export const buildViewComparison = (cs, comparison) => {
  const awarded = new Set(
    (cs?.items ?? []).map((item) => item.quotationItemId)
  );
  const vendors = (comparison?.vendors ?? []).filter((v) => v.isSubmitted);
  const lines = (comparison?.lines ?? []).map((line) => ({
    ...line,
    cells: vendors.map((vendor) => {
      const offer = findOffer(line, vendor.supplierId);
      return {
        vendor,
        offer,
        isAwarded: Boolean(offer && awarded.has(offer.quotationItemId))
      };
    })
  }));
  return { vendors, lines };
};

/** Award Summary: the awarded items grouped by the vendor they went to. */
export const buildAwardSummary = (cs) => {
  const byVendor = new Map();
  (cs?.items ?? []).forEach((item) => {
    const row = byVendor.get(item.supplierId) ?? {
      supplierId: item.supplierId,
      supplierName: item.supplierName,
      quotationNo: item.quotationNo,
      items: 0,
      amount: 0
    };
    row.items += 1;
    row.amount += toNumber(item.amount);
    byVendor.set(item.supplierId, row);
  });
  return [...byVendor.values()];
};

const fmtDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : '';

export const formatViewDate = fmtDate;

/** Printable markup of the View page (awarded cells marked). */
export const buildViewPrintHtml = ({ cs, view, summary, totalLines, prNo }) => {
  const e = escapeHtml;
  const cur = cs.currencyCode;
  const { vendors, lines } = view;

  const summaryRows = summary
    .map(
      (row) =>
        `<tr><td>${e(row.supplierName)}</td><td>${e(row.quotationNo)}</td><td class="ctr">${row.items} / ${totalLines}</td><td class="num">${e(
          amountFormatter(row.amount)
        )}</td></tr>`
    )
    .join('');

  const lineRows = lines
    .map(
      (line) =>
        `<tr><td class="ctr">${e(line.slNo)}</td><td>${e(line.productName)}</td><td class="ctr">${e(
          amountFormatter(toNumber(line.rfqQuantity))
        )} ${e(line.uomName)}</td>${line.cells
          .map((cell) =>
            cell.offer
              ? `<td class="num${cell.isAwarded ? ' win' : ''}">${cell.isAwarded ? '✓ ' : ''}${e(
                  amountFormatter(toNumber(cell.offer.unitPrice))
                )}</td>`
              : '<td class="ctr">-</td>'
          )
          .join('')}</tr>`
    )
    .join('');

  const termRows = getTermRows(cur)
    .map(
      (row) =>
        `<tr><td>${e(row.label)}</td>${vendors
          .map((v) => `<td class="ctr">${e(row.value(v))}</td>`)
          .join('')}</tr>`
    )
    .join('');

  return `<div>
    <h2>Comparative Statement - ${e(cs.rfqSubject)}</h2>
    <div class="meta">CS: ${e(cs.csNo)} &nbsp; RFQ: ${e(cs.rfqNo)} &nbsp; PR: ${e(prNo)} &nbsp; Status: ${e(
      cs.statusName
    )} &nbsp; Submitted by: ${e(cs.submittedByName || '-')} ${e(fmtDate(cs.submittedDate))} &nbsp; Awarded total: ${e(cur)} ${e(amountFormatter(toNumber(cs.totalAmount)))}</div>
    <h3>Award Summary</h3>
    <table><thead><tr><th>Vendor</th><th>Quotation</th><th>Items</th><th>Amount</th></tr></thead><tbody>${summaryRows}</tbody></table>
    <h3>Item-wise Comparison</h3>
    <table><thead><tr><th>#</th><th>Item</th><th>Qty</th>${vendors
      .map((v) => `<th>${e(v.supplierName)}</th>`)
      .join('')}</tr></thead><tbody>${lineRows}
      <tr><td colspan="3" class="ctr"><b>Quoted Total</b></td>${vendors
        .map(
          (v) =>
            `<td class="num"><b>${e(amountFormatter(toNumber(v.totalAmount)))}</b></td>`
        )
        .join('')}</tr></tbody></table>
    <h3>Key Terms</h3>
    <table><thead><tr><th>Term</th>${vendors
      .map((v) => `<th>${e(v.supplierName)}</th>`)
      .join('')}</tr></thead><tbody>${termRows}</tbody></table>
    <div><b>Recommendation:</b> ${e(cs.recommendation || '-')}</div>
    ${
      cs.approverRemarks
        ? `<div><b>${e(cs.statusName)} by ${e(cs.decidedByName || '-')} ${e(
            fmtDate(cs.decidedDate)
          )}:</b> ${e(cs.approverRemarks)}</div>`
        : ''
    }
  </div>`;
};

/**
 * The saved awards of a statement (Get/{id}) as the entry page's selection:
 * { [rfqItemId]: offer }, the offers taken from the RFQ's comparison. An award
 * whose offer is no longer in the comparison (removed since) is left out.
 */
export const buildSavedSelection = (cs, comparison) => {
  const selection = {};
  (cs?.items ?? []).forEach((item) => {
    const line = (comparison?.lines ?? []).find(
      (l) => l.rfqItemId === item.rfqItemId
    );
    const offer = (line?.offers ?? []).find(
      (o) => o.quotationItemId === item.quotationItemId && !o.isRemoved
    );
    if (offer) selection[item.rfqItemId] = offer;
  });
  return selection;
};
