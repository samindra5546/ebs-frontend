// --- third-party packages ---
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { dimensionResolver } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import { postingKeyTypes } from '@accounting/utils/constants';
import formatDate from '@accounting/utils/formatDate';

/**
 * The five ledgers on /general-ledger-report (2026-11-05 rewrite of the old
 * generic Forms.jsx). Every tab is the same form around a different account
 * field: the GL tab picks a chart-of-account (branch-scoped) and can filter by
 * the opposite leg; the four party tabs pick a party and its recon GLs.
 *
 * `account.nameKey` / `account.numberKey` are the display fields the preview's
 * title and exports read (its selectedAccountMapping uses the same keys), so
 * they travel with the submitted params.
 */
const partyLedger = (type, party, endpoint) => ({
  type,
  title: `${party} Ledger`,
  accountTitle: `${party} Details`,
  account: {
    name: `${party.toLowerCase()}Id`,
    label: `${party} Code & Name`,
    nameKey: `${party.toLowerCase()}Name`,
    numberKey: 'accountNumber',
    endpoint
  },
  hasReconGl: true,
  hasOppositeFilter: false
});

export const LEDGERS = [
  {
    type: postingKeyTypes.GL,
    title: 'General Ledger',
    accountTitle: 'GL Details',
    account: {
      name: 'chartOfAccountId',
      label: 'Account Number & Name',
      nameKey: 'chartOfAccountName',
      numberKey: 'chartOfAccountNumber'
      // Options are branch-scoped - LedgerFilterForm loads them.
    },
    hasReconGl: false,
    hasOppositeFilter: true
  },
  partyLedger(
    postingKeyTypes.Vendor,
    'Supplier',
    `${API.SUPPLIER_DD}?hasReconGL=false&active=false`
  ),
  partyLedger(postingKeyTypes.Customer, 'Customer', API.CUSTOMER_DD),
  partyLedger(postingKeyTypes.Employee, 'Employee', API.EMPLOYEE_DD),
  partyLedger(postingKeyTypes.Feeder, 'Feeder', API.FEEDER_DD)
];

export const findLedger = (type) =>
  LEDGERS.find((ledger) => ledger.type === Number(type)) ?? LEDGERS[0];

/* ── GL tab: Opposite GL / Sub GL options per Account Type ─────────────── */

// `branchIdsQuery` scopes the GL variant exactly like Account Number & Name.
// Gateway (reconGlTypes 5) has no dropdown endpoint, so it stays absent.
export const oppositeAccountEndpoint = (accountTypeCode, branchIdsQuery) =>
  ({
    Vendor: `${API.SUPPLIER_DD}?hasReconGL=true&active=true`,
    Customer: `${API.CUSTOMER_DD}?hasReconGL=true&active=true`,
    Bank: API.DROPDOWN_ACCOUNT,
    GL: branchIdsQuery
      ? `${API.GlCode}?isActive=true&branchIds=${branchIdsQuery}`
      : null,
    Employee: `${API.EMPLOYEE_DD}?hasReconGL=true&active=true`,
    Feeder: `${API.FEEDER_DD}?hasReconGL=true&active=true`
  })[accountTypeCode] ?? null;

/* ── validation ────────────────────────────────────────────────────────── */

const requiredValue = (label) => yup.string().required(`${label} is required`);

const atLeastOne = () =>
  yup.array().nullable().min(1, 'Select at least one option').default([]);

// GL tab: Opposite GL / Sub GL is required once an Account Type is picked
// (2026-11-05 - the old form meant to, but its handler threw before it could,
// so the report used to run on Account Type alone). `required` rejects the
// null a fresh or just-cleared field holds; `min(1)` an emptied selection.
const oppositeAccounts = () =>
  yup
    .array()
    .nullable()
    .when('accountType', {
      is: (accountType) => !!accountType,
      then: (schema) =>
        schema
          .required('Select at least one option')
          .min(1, 'Select at least one option')
    });

export const buildLedgerSchema = (ledger) =>
  yup
    .object()
    .shape({
      fromDate: requiredValue('From Date'),
      toDate: requiredValue('To Date'),
      currencyCode: requiredValue('Currency'),
      branchIds: atLeastOne(),
      documentTypeIds: atLeastOne(),
      [ledger.account.name]: requiredValue(ledger.account.label),
      ...(ledger.hasReconGl && { reconGlIds: atLeastOne() }),
      ...(ledger.hasOppositeFilter && {
        oppositeAccountIds: oppositeAccounts()
      })
    })
    .test(
      'dateValidation',
      '"From Date" is greater than "To Date"',
      (values) => !(new Date(values.fromDate) > new Date(values.toDate))
    );

/* ── initial values (fresh visit or arrival from another report) ───────── */

const pickByValue = (options, ids) =>
  ids?.length > 0
    ? options?.filter((option) => ids.includes(option?.value))
    : options;

/**
 * `incoming` is the filter another report navigated in with (useReportNavigation
 * myFilters, `{}` on a fresh visit); `resolvedDimensions` its parsed
 * dimension items. Voucher types and recon GLs default to ALL, or to the
 * incoming ids when it names some.
 */
export const buildInitialValues = ({
  ledger,
  incoming = {},
  resolvedDimensions = {},
  documentTypes = [],
  reconGls = [],
  branchIds,
  currencyCode
}) => ({
  fromDate: incoming.fromDate ?? '',
  toDate: incoming.toDate ?? '',
  referenceCode: incoming.referenceCode ?? '',
  narration: incoming.narration ?? '',
  // Lower-cased: currency radio values are lower case, and the Chart of
  // Accounts link sends e.g. 'BDT'.
  currencyCode: incoming.currencyCode
    ? String(incoming.currencyCode).toLowerCase()
    : currencyCode,
  branchIds,
  documentTypeIds: pickByValue(documentTypes, incoming.documentTypeIds),
  ...(ledger.hasReconGl && {
    reconGlIds: pickByValue(reconGls, incoming.reconGlIds)
  }),
  [ledger.account.name]: incoming[ledger.account.name] ?? null,
  [ledger.account.nameKey]: incoming[ledger.account.nameKey] ?? '',
  [ledger.account.numberKey]: incoming[ledger.account.numberKey] ?? '',
  ...(ledger.hasOppositeFilter && {
    accountType: null,
    oppositeAccountIds: null
  }),
  isWithRectifyingEntries: !!incoming.isWithRectifyingEntries,
  isWithUnposted: !!incoming.isWithUnposted,
  ...resolvedDimensions
});

/* ── submitted params ──────────────────────────────────────────────────── */

/**
 * What the preview receives. It maps these onto each ledger's request model
 * itself (LedgerReportGeneralPreview's selectedAccountMapping), so option
 * arrays stay `{ label, value }` objects here and display fields ride along.
 */
export const buildLedgerParams = (
  data,
  { ledger, accountTypes = [], toPayloadCurrency }
) => {
  const dimensionData = dimensionResolver(data)?.[0];
  const values = Object.fromEntries(
    Object.entries(data).filter(([key]) => !key.startsWith('dimension'))
  );

  return {
    ...values,
    referenceCode: data?.referenceCode || '',
    fromDate: formatDate(data?.fromDate),
    toDate: formatDate(data?.toDate),
    // Branch base currency => null ("as booked"); see toReportPayloadCurrency.
    currencyCode: toPayloadCurrency(data?.currencyCode),
    isWithUnposted: !!data?.isWithUnposted,
    // The dropdown holds the type's code; the report wants its id.
    ...(ledger.hasOppositeFilter && {
      accountType: accountTypes.find((type) => type.code === data?.accountType)
        ?.id
    }),
    filteringAccountType: ledger.type,
    dimensionItem: Object.keys(dimensionData ?? {}).length
      ? JSON.stringify({ ...dimensionData })
      : null
  };
};
